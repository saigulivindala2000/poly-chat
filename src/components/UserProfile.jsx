import { getLanguageFlag } from '../services/translationService';

export default function UserProfile({ user, isActive, onClick }) {
  return (
    <div
      className={`user-profile ${isActive ? 'active' : ''}`}
      onClick={onClick}
      id={`user-profile-${user.id}`}
    >
      <div className="user-avatar-wrapper">
        <div
          className="user-avatar"
          style={{ background: user.avatarColor }}
        >
          {user.name.charAt(0).toUpperCase()}
        </div>
        <div className={`online-indicator ${user.isOnline ? 'online' : 'offline'}`} />
      </div>
      <div className="user-info">
        <span className="user-name">{user.name}</span>
        <span className="user-lang">
          {getLanguageFlag(user.language)} {user.language.toUpperCase()}
        </span>
      </div>
    </div>
  );
}
