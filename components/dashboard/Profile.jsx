"use client";

import React, { useState } from "react";
import styles from "../../assets/styles/dashboard/profile.module.css";
import {
  Person,
  Edit,
  Save,
  Cancel,
  PermContactCalendar,
  VerifiedUser,
  CreditCard,
  AutoAwesome,
  AccountCircle,
} from "@mui/icons-material";
import Link from "next/link";

// ✅ Utility functions for date formatting
const formatDate = (dateString) => {
  if (!dateString) return "N/A";
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

// ✅ SSR-friendly Profile component
export default function Profile({ user, userTier }) {
  const [isEditing, setIsEditing] = useState(false);
  const [saveStatus, setSaveStatus] = useState({ type: "", message: "" });

  // Use data directly from SSR
  const userData = user || {
    firstName: "John",
    lastName: "Doe",
    email: "john@example.com",
    username: "johndoe123",
    university: "University of Nairobi",
    course: "Computer Science",
    yearOfStudy: "3rd Year",
    createdAt: "2024-05-01",
    lastLogin: "2024-10-29",
  };

  const [formData, setFormData] = useState({
    firstName: userData.firstName || "",
    lastName: userData.lastName || "",
    university: userData.university || "",
    course: userData.course || "",
    yearOfStudy: userData.yearOfStudy || "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaveStatus({ type: "loading", message: "Saving..." });

    try {
      const res = await fetch("/api/user/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!res.ok) throw new Error("Failed to update profile");
      setSaveStatus({ type: "success", message: "Profile updated!" });
      setIsEditing(false);
    } catch (err) {
      setSaveStatus({ type: "error", message: err.message });
    }
  };

  const handleCancel = () => {
    setFormData({
      firstName: userData.firstName || "",
      lastName: userData.lastName || "",
      university: userData.university || "",
      course: userData.course || "",
      yearOfStudy: userData.yearOfStudy || "",
    });
    setIsEditing(false);
  };

  // ✅ Tier Badge Renderer
  const renderTierBadge = (tierName) => {
    switch (tierName) {
      case "A Student":
        return <span className={styles.premiumBadge}>A Student</span>;
      case "B Student":
        return <span className={styles.basicBadge}>B Student</span>;
      default:
        return <span className={styles.freeBadge}>Free Plan</span>;
    }
  };

  return (
    <div className={styles.profileContainer}>
      <div className={styles.profileHeader}>
        <h1>My Profile</h1>
        <p>Manage your personal information and account</p>
      </div>

      <div className={styles.profileGrid}>
        {/* Profile Info Card */}
        <div className={styles.profileCard}>
          <div className={styles.cardHeader}>
            <h2>
              <Person /> Personal Information
            </h2>
            {!isEditing && (
              <button
                className={styles.editButton}
                onClick={() => setIsEditing(true)}
              >
                <Edit /> Edit
              </button>
            )}
          </div>

          {!isEditing ? (
            <div className={styles.profileInfo}>
              <div className={styles.avatarIcon}>
                <AccountCircle />
              </div>

              <div className={styles.infoDetails}>
                <div className={styles.infoItem}>
                  <span className={styles.infoLabel}>Name:</span>
                  <span className={styles.infoValue}>
                    {userData.firstName} {userData.lastName}
                  </span>
                </div>
                <div className={styles.infoItem}>
                  <span className={styles.infoLabel}>Email:</span>
                  <span className={styles.infoValue}>{userData.email}</span>
                </div>
                <div className={styles.infoItem}>
                  <span className={styles.infoLabel}>University:</span>
                  <span className={styles.infoValue}>
                    {userData.university}
                  </span>
                </div>
                <div className={styles.infoItem}>
                  <span className={styles.infoLabel}>Course:</span>
                  <span className={styles.infoValue}>{userData.course}</span>
                </div>
                <div className={styles.infoItem}>
                  <span className={styles.infoLabel}>Year:</span>
                  <span className={styles.infoValue}>
                    {userData.yearOfStudy}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className={styles.editForm}>
              <div className={styles.formGrid}>
                {["firstName", "lastName", "university", "course"].map(
                  (field) => (
                    <div key={field} className={styles.formGroup}>
                      <label htmlFor={field}>
                        {field.replace(/^\w/, (c) => c.toUpperCase())}
                      </label>
                      <input
                        id={field}
                        name={field}
                        value={formData[field]}
                        onChange={handleChange}
                      />
                    </div>
                  )
                )}
                <div className={styles.formGroup}>
                  <label htmlFor="yearOfStudy">Year of Study</label>
                  <select
                    id="yearOfStudy"
                    name="yearOfStudy"
                    value={formData.yearOfStudy}
                    onChange={handleChange}
                  >
                    <option>1st Year</option>
                    <option>2nd Year</option>
                    <option>3rd Year</option>
                    <option>4th Year</option>
                    <option>5th Year</option>
                    <option>Postgraduate</option>
                  </select>
                </div>
              </div>

              <div className={styles.formActions}>
                <button
                  type="button"
                  className={styles.cancelButton}
                  onClick={handleCancel}
                >
                  <Cancel /> Cancel
                </button>
                <button type="submit" className={styles.saveButton}>
                  <Save /> Save
                </button>
              </div>

              {saveStatus.message && (
                <p
                  className={
                    saveStatus.type === "error"
                      ? styles.errorMessage
                      : styles.successMessage
                  }
                >
                  {saveStatus.message}
                </p>
              )}
            </form>
          )}
        </div>

        {/* Account Info */}
        <div className={styles.accountInfoCard}>
          <div className={styles.cardHeader}>
            <h2>
              <PermContactCalendar /> Account Information
            </h2>
          </div>
          <div className={styles.accountDetails}>
            <div className={styles.infoItem}>
              <span className={styles.infoLabel}>Member Since:</span>
              <span className={styles.infoValue}>
                {formatDate(userData.createdAt)}
              </span>
            </div>
            <div className={styles.infoItem}>
              <span className={styles.infoLabel}>Account Type:</span>
              <span className={styles.infoValue}>
                {renderTierBadge(userTier)}
              </span>
            </div>
          </div>

          <div className={styles.accountActions}>
            <Link href="/dashboard/settings" className={styles.settingsButton}>
              Manage Account Settings
            </Link>
          </div>
        </div>

        {/* Subscription Card */}
        <div className={styles.subscriptionCard}>
          <div className={styles.cardHeader}>
            <h2>
              <VerifiedUser /> Subscription
            </h2>
          </div>
          <div className={styles.planDetails}>
            <p>
              Your current plan: <strong>{userTier}</strong>
            </p>
            {userTier === "Free" && (
              <Link href="/dashboard/upgrade" className={styles.upgradeButton}>
                Upgrade to B Student
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
