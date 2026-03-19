/**
 * LangGraph-style Agent
 * 
 * Implements a real agentic AI loop using:
 *  - Groq LLM (llama-3.3-70b) for reasoning and tool selection
 *  - MCP tool schemas for tool definitions
 *  - LangGraph-inspired State Graph for orchestration
 * 
 * LangGraph Concepts Implemented:
 * ┌─────────────────────────────────────────────────────┐
 * │                  STATE GRAPH                         │
 * │                                                      │
 * │  START ──► AGENT NODE ──► TOOLS NODE ──► AGENT NODE │
 * │                │                                     │
 * │                └──────────────────────► END          │
 * │                   (no tool calls)                    │
 * └─────────────────────────────────────────────────────┘
 * 
 * Nodes:
 *   - agent_node: Calls Groq LLM → decides to call tools or respond
 *   - tools_node: Executes MCP tools → returns results to agent
 * 
 * Edges:
 *   - START → agent_node (always)
 *   - agent_node → tools_node (if LLM requested tool calls)
 *   - agent_node → END (if LLM gave final answer)
 *   - tools_node → agent_node (always — loop back with tool results)
 * 
 * State:
 *   - messages: full conversation history (for LLM context)
 *   - toolCalls: pending tool calls from LLM
 *   - toolResults: results from executed MCP tools
 *   - iteration: loop counter (prevent infinite loops)
 *   - status: current graph state
 */

import { getGroqClient, GROQ_MODEL, SYSTEM_PROMPT } from './groqClient';
import {
  MCP_TOOLS,
  mcpToolsToGroqFormat,
  executeMcpTool,
} from './mcpTools';

// ============================================================
// AGENT STATE
// The full state passed between graph nodes
// ============================================================

const createInitialState = (userMessage, conversationHistory = []) => ({
  // Full message history for LLM context window
  messages: [
    { role: 'system', content: SYSTEM_PROMPT },
    ...conversationHistory,
    { role: 'user', content: userMessage },
  ],

  // LangGraph state fields
  toolCalls: [],        // Pending tool calls requested by LLM
  toolResults: [],      // Results from executed MCP tools
  finalResponse: null,  // Final text response to show user
  iteration: 0,         // Loop counter
  maxIterations: 5,     // Safety limit

  // Agent event stream (for UI visualization)
  events: [],
});

// ============================================================
// GRAPH NODES
// ============================================================

/**
 * AGENT NODE
 * Calls Groq LLM with current state → gets response
 * If LLM requests tool calls → transition to tools_node
 * If LLM gives text response → transition to END
 */
async function agentNode(state, emit) {
  emit({
    type: 'node',
    node: 'agent',
    status: 'running',
    icon: '🧠',
    content: `**LLM Reasoning** (iteration ${state.iteration + 1}) — Calling Groq llama-3.3-70b...`,
  });

  const groq = getGroqClient();

  // Call Groq LLM with MCP tools converted to Groq format
  const response = await groq.chat.completions.create({
    model: GROQ_MODEL,
    messages: state.messages,
    tools: mcpToolsToGroqFormat(MCP_TOOLS),
    tool_choice: 'auto',       // LLM decides whether to call tools
    temperature: 0.3,           // Lower temp for consistent tool use
    max_tokens: 1024,
  });

  const choice = response.choices[0];
  const message = choice.message;

  // Add LLM's response to message history
  state.messages.push(message);

  if (choice.finish_reason === 'tool_calls' && message.tool_calls?.length > 0) {
    // LLM requested tool calls → emit tool selection event
    emit({
      type: 'tool_selection',
      node: 'agent',
      icon: '🎯',
      content: `**LLM selected ${message.tool_calls.length} tool(s):** ${
        message.tool_calls.map(tc => `\`${tc.function.name}\``).join(', ')
      }`,
      toolCalls: message.tool_calls,
    });

    state.toolCalls = message.tool_calls;
    return 'tools';  // → route to tools_node
  } else {
    // LLM gave final answer — no tool calls
    emit({
      type: 'final_answer',
      node: 'agent',
      icon: '💬',
      content: '**Generating final response...**',
    });

    state.finalResponse = message.content;
    return 'end';  // → route to END
  }
}

/**
 * TOOLS NODE
 * Executes all MCP tools requested by the LLM
 * Returns results to agent_node for next iteration
 */
async function toolsNode(state, emit) {
  emit({
    type: 'node',
    node: 'tools',
    status: 'running',
    icon: '⚙️',
    content: `**MCP Tool Executor** — Running ${state.toolCalls.length} tool(s)...`,
  });

  const toolResults = [];

  for (const toolCall of state.toolCalls) {
    const toolName = toolCall.function.name;
    let toolArgs = {};

    try {
      toolArgs = JSON.parse(toolCall.function.arguments);
    } catch {
      toolArgs = {};
    }

    emit({
      type: 'tool_call',
      node: 'tools',
      icon: '🔧',
      content: `Calling MCP tool: **${toolName}**`,
      toolName,
      toolArgs,
    });

    // Execute the MCP tool
    const result = await executeMcpTool(toolName, toolArgs);
    toolResults.push({ toolName, toolArgs, result });

    emit({
      type: 'tool_result',
      node: 'tools',
      icon: '✅',
      content: `Tool **${toolName}** completed`,
      toolName,
      result,
    });

    // Add tool result to message history (OpenAI/Groq format)
    state.messages.push({
      role: 'tool',
      tool_call_id: toolCall.id,
      content: JSON.stringify(result),
    });
  }

  state.toolResults = toolResults;
  state.toolCalls = [];
  return 'agent';  // → always route back to agent_node
}

// ============================================================
// CONDITIONAL EDGE
// LangGraph uses conditional edges to route between nodes
// ============================================================

function routeAfterAgent(nextNode) {
  // This implements the conditional edge logic:
  // if LLM called tools → tools_node
  // if LLM responded   → END
  return nextNode;
}

// ============================================================
// LANGGRAPH-STYLE STATE GRAPH
// The main agent orchestration class
// ============================================================

class PolyLangGraph {
  constructor() {
    // Define the graph nodes
    this.nodes = {
      agent: agentNode,
      tools: toolsNode,
    };

    // Define edges (routing logic)
    this.edges = {
      start: 'agent',    // START always goes to agent
      agent: (next) => next === 'tools' ? 'tools' : 'end',  // Conditional
      tools: () => 'agent',  // Tools always loop back to agent
    };
  }

  /**
   * Run the state graph
   * Yields events as they happen for real-time UI updates
   * 
   * @param {string} userMessage - The user's message
   * @param {Array} conversationHistory - Previous messages for context
   * @returns {AsyncGenerator} - Streams events + final state
   */
  async *run(userMessage, conversationHistory = []) {
    const state = createInitialState(userMessage, conversationHistory);
    const events = [];

    function emit(event) {
      events.push(event);
    }

    yield {
      type: 'graph_start',
      icon: '🚀',
      content: 'Starting LangGraph Agent...',
    };

    // START → agent node
    let currentNode = this.edges.start;

    while (currentNode !== 'end' && state.iteration < state.maxIterations) {
      state.iteration++;

      yield {
        type: 'node_enter',
        node: currentNode,
        icon: currentNode === 'agent' ? '🧠' : '⚙️',
        content: `Entering **${currentNode}_node**`,
      };

      // Execute current node
      const handler = this.nodes[currentNode];
      const nextNode = await handler(state, (event) => {
        // Emit real-time events as they happen
        this._latestEvent = event;
        events.push(event);
      });

      // Yield all buffered events
      for (const event of events.splice(0)) {
        yield event;
      }

      // Determine next node (conditional edges)
      const edgeFn = this.edges[currentNode];
      currentNode = typeof edgeFn === 'function' ? edgeFn(nextNode) : edgeFn;

      if (currentNode === 'end') break;
    }

    // Yield final state
    yield {
      type: 'graph_end',
      icon: '🏁',
      content: 'Agent completed',
      finalResponse: state.finalResponse,
      toolResults: state.toolResults,
      iterations: state.iteration,
      allEvents: events,
    };
  }
}

// Singleton graph instance
export const polyLangGraph = new PolyLangGraph();

// ============================================================
// MAIN AGENT ENTRY POINT
// Used by the React app
// ============================================================

/**
 * Run the PolyChat LangGraph agent on a user message
 * 
 * @param {string} userMessage  
 * @param {object} context - { messages, currentLang, etc. }
 * @returns {AsyncGenerator} - Yields reasoning steps + final result
 */
export async function* runAgent(userMessage, context = {}) {
  // Build conversation history from chat messages (last 8 messages)
  const conversationHistory = (context.messages || [])
    .filter(m => !m.isAgent)
    .slice(-8)
    .map(m => ({
      role: m.senderId === context.currentUserId ? 'user' : 'assistant',
      content: `[${m.senderName} in ${m.senderLang}]: ${m.text}`,
    }));

  try {
    yield* polyLangGraph.run(userMessage, conversationHistory);
  } catch (error) {
    yield {
      type: 'error',
      icon: '❌',
      content: error.message,
      error: error.message,
    };
  }
}
