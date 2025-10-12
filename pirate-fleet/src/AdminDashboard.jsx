import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { leaderboardAPI } from "./services/api";
import { useAuth } from "./AuthContext";
import "./AdminDashboard.css";

export default function AdminDashboard() {
  const { user, isAdmin } = useAuth();
  const queryClient = useQueryClient();
  const [selectedUser, setSelectedUser] = useState(null);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [actionType, setActionType] = useState("");

  // Call all hooks at the top level BEFORE any conditional returns
  const { data: usersData, isLoading, error } = useQuery(
    ["admin-users"],
    leaderboardAPI.getAllUsers,
    {
      refetchInterval: 30000,
      enabled: isAdmin(), // Only fetch if user is admin
    }
  );

  const toggleVisibilityMutation = useMutation(
    ({ userId, visible }) => leaderboardAPI.toggleUserVisibility(userId, visible),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(["admin-users"]);
        queryClient.invalidateQueries(["leaderboard"]);
        setShowConfirmDialog(false);
      },
    }
  );

  const removeUserMutation = useMutation(
    (userId) => leaderboardAPI.removeUser(userId),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(["admin-users"]);
        queryClient.invalidateQueries(["leaderboard"]);
        setShowConfirmDialog(false);
      },
    }
  );

  const restoreUserMutation = useMutation(
    (userId) => leaderboardAPI.restoreUser(userId),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(["admin-users"]);
        queryClient.invalidateQueries(["leaderboard"]);
        setShowConfirmDialog(false);
      },
    }
  );

  const resetProgressMutation = useMutation(
    (userId) => leaderboardAPI.resetUserProgress(userId),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(["admin-users"]);
        queryClient.invalidateQueries(["leaderboard"]);
        setShowConfirmDialog(false);
      },
    }
  );

  const users = usersData?.data?.users || [];

  if (!isAdmin()) {
    return (
      <div className="admin-dashboard">
        <div className="access-denied">
          <h2>🚫 Access Denied</h2>
          <p>You need admin privileges to access this page.</p>
        </div>
      </div>
    );
  }

  const handleAction = (user, action) => {
    setSelectedUser(user);
    setActionType(action);
    setShowConfirmDialog(true);
  };

  const confirmAction = () => {
    if (!selectedUser) return;

    switch (actionType) {
      case "toggle-visibility":
        toggleVisibilityMutation.mutate({
          userId: selectedUser.id,
          visible: !selectedUser.visible,
        });
        break;
      case "remove":
        removeUserMutation.mutate(selectedUser.id);
        break;
      case "restore":
        restoreUserMutation.mutate(selectedUser.id);
        break;
      case "reset-progress":
        resetProgressMutation.mutate(selectedUser.id);
        break;
      default:
        break;
    }
  };

  const getActionText = () => {
    if (!selectedUser) return "";
    
    switch (actionType) {
      case "toggle-visibility":
        return `Are you sure you want to ${selectedUser.visible ? "hide" : "show"} ${selectedUser.username}?`;
      case "remove":
        return `Are you sure you want to remove ${selectedUser.username} from the leaderboard?`;
      case "restore":
        return `Are you sure you want to restore ${selectedUser.username} to the leaderboard?`;
      case "reset-progress":
        return `Are you sure you want to reset all progress for ${selectedUser.username}? This action cannot be undone!`;
      default:
        return "";
    }
  };

  if (isLoading) {
    return (
      <div className="admin-dashboard">
        <div className="loading">Loading admin dashboard...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-dashboard">
        <div className="error">Failed to load admin dashboard</div>
      </div>
    );
  }

  return (
    <div className="admin-dashboard">
      <div className="admin-header">
        <h1>🏴‍☠️ Admin Dashboard</h1>
        <p>Manage users and leaderboard settings</p>
      </div>

      <div className="admin-stats">
        <div className="stat-card">
          <h3>Total Users</h3>
          <span className="stat-number">{users.length}</span>
        </div>
        <div className="stat-card">
          <h3>Visible Users</h3>
          <span className="stat-number">
            {users.filter(u => u.visible).length}
          </span>
        </div>
        <div className="stat-card">
          <h3>Hidden Users</h3>
          <span className="stat-number">
            {users.filter(u => !u.visible).length}
          </span>
        </div>
        <div className="stat-card">
          <h3>Admins</h3>
          <span className="stat-number">
            {users.filter(u => u.role === "admin").length}
          </span>
        </div>
      </div>

      <div className="users-table-container">
        <h2>User Management</h2>
        <table className="admin-table">
          <thead>
            <tr>
              <th>Username</th>
              <th>Email</th>
              <th>Role</th>
              <th>Visible</th>
              <th>Score</th>
              <th>Levels</th>
              <th>Joined</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id} className={user.visible ? "" : "hidden-user"}>
                <td>{user.username}</td>
                <td>{user.email}</td>
                <td>
                  <span className={`role-badge ${user.role}`}>
                    {user.role}
                  </span>
                </td>
                <td>
                  <span className={`visibility-badge ${user.visible ? "visible" : "hidden"}`}>
                    {user.visible ? "👁️" : "🚫"}
                  </span>
                </td>
                <td>{user.totalScore.toLocaleString()}</td>
                <td>{user.completedLevels}</td>
                <td>{new Date(user.createdAt).toLocaleDateString()}</td>
                <td>
                  <div className="action-buttons">
                    <button
                      onClick={() => handleAction(user, "toggle-visibility")}
                      className={`action-btn ${user.visible ? "hide" : "show"}`}
                      title={user.visible ? "Hide from leaderboard" : "Show on leaderboard"}
                    >
                      {user.visible ? "🚫" : "👁️"}
                    </button>
                    
                    {user.visible ? (
                      <button
                        onClick={() => handleAction(user, "remove")}
                        className="action-btn remove"
                        title="Remove from leaderboard"
                      >
                        🗑️
                      </button>
                    ) : (
                      <button
                        onClick={() => handleAction(user, "restore")}
                        className="action-btn restore"
                        title="Restore to leaderboard"
                      >
                        🔄
                      </button>
                    )}
                    
                    <button
                      onClick={() => handleAction(user, "reset-progress")}
                      className="action-btn reset"
                      title="Reset user progress"
                    >
                      🔄
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Confirmation Dialog */}
      {showConfirmDialog && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Confirm Action</h3>
            <p>{getActionText()}</p>
            <div className="modal-actions">
              <button
                onClick={() => setShowConfirmDialog(false)}
                className="btn-cancel"
              >
                Cancel
              </button>
              <button
                onClick={confirmAction}
                className="btn-confirm"
                disabled={
                  toggleVisibilityMutation.isLoading ||
                  removeUserMutation.isLoading ||
                  restoreUserMutation.isLoading ||
                  resetProgressMutation.isLoading
                }
              >
                {toggleVisibilityMutation.isLoading ||
                removeUserMutation.isLoading ||
                restoreUserMutation.isLoading ||
                resetProgressMutation.isLoading
                  ? "Processing..."
                  : "Confirm"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
