"use client";

import React, { useEffect, useState } from "react";
import styles from "../../assets/styles/dashboard/dashboard.module.css";
import { useAuth } from "../../context/AuthContext";
import Link from "next/link";
import { useRouter } from "next/navigation";
import SearchIcon from "@mui/icons-material/Search";

// MUI Icons
import MenuBookIcon from "@mui/icons-material/MenuBook";
import HelpOutlineIcon from "@mui/icons-material/HelpOutline";
import UploadFileIcon from "@mui/icons-material/UploadFile";
import ChatIcon from "@mui/icons-material/Chat";
import AnalyticsIcon from "@mui/icons-material/Analytics";
import LockIcon from "@mui/icons-material/Lock";
import WorkspacePremiumIcon from "@mui/icons-material/WorkspacePremium";
import {
  School,
  Bookmark,
  TrendingUp,
  AutoAwesome,
  EmojiObjects,
  Psychology,
  QuestionAnswer,
  Chat,
  Speed,
} from "@mui/icons-material";

const Dashboard = ({ user, userTier }) => {
  
  const [selectedCourse, setSelectedCourse] = useState("");
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");

  const courses = [
    "Engineering",
    "Computer Science",
    "Business Administration",
    "Medicine",
    "Law",
    "Education",
    // Add more courses as needed
  ];

  const quickGuideSteps = [
    {
      icon: <MenuBookIcon />,
      title: "Browse Notes",
      description: "Search and download study materials from your peers",
      locked: false,
    },
    {
      icon: <UploadFileIcon />,
      title: "Share Notes",
      description: "Upload and share your study materials with others",
      locked: userTier === "Free",
    },
    {
      icon: <ChatIcon />,
      title: "Chat Support",
      description: "Get help from AI and connect with other students",
      locked: userTier === "Free",
    },
  ];


  // Get chat limit based on tier
  const getChatLimit = () => {
    if (userTier === "A Student") return "100";
    if (userTier === "B Student") return "50";
    return "0";
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      // Navigate to notes page with search query
      router.push(`/dashboard/notes?search=${encodeURIComponent(searchQuery)}`);
    }
  };

  // Always use SSR displayName for welcome message
  const displayName = user?.displayName || user?.username || user?.email || 'User';

  return (
    <div className={styles.dashboardContainer}>
      {/* Welcome Section */}
      <section className={styles.welcomeSection}>
        <h1>Welcome, {displayName}!</h1>
        <p>
          Your one-stop platform for sharing and accessing quality study
          materials.
        </p>
  {userTier === "Free" && (
          <div className={styles.upgradeBanner}>
            <WorkspacePremiumIcon />
            <p>Upgrade to unlock all features and get unlimited access!</p>
            <Link href="/dashboard/upgrade" className={styles.upgradeButton}>
              Upgrade Now
            </Link>
          </div>
        )}
      </section>

      {/* Quick Guide Section */}
      <section className={styles.quickGuideSection}>
        <h2>Quick Guide</h2>
        <div className={styles.guideGrid}>
          {quickGuideSteps.map((step, index) => (
            <div
              key={index}
              className={`${styles.guideCard} ${
                step.locked ? styles.locked : ""
              }`}
            >
              <div className={styles.guideIcon}>
                {step.icon}
                {step.locked && <LockIcon className={styles.lockIcon} />}
              </div>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
              {step.locked && (
                <Link
                  href="/dashboard/chat-upgrade"
                  className={styles.unlockFeature}
                >
                  Unlock Feature
                </Link>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Course Selection */}
      <section className={styles.courseSection}>
        <h2>Select Your Course</h2>
        <div className={styles.courseGrid}>
          {courses.slice(0, 6).map((course, index) => (
            <button
              key={index}
              className={`${styles.courseButton} ${
                selectedCourse === course ? styles.selected : ""
              }`}
              onClick={() => setSelectedCourse(course)}
            >
              {course}
            </button>
          ))}
        </div>
        <Link href="/dashboard/notes" className={styles.seeMoreLink}>
          See More Courses <span>→</span>
        </Link>
      </section>

      {/* Search Section */}
      <section className={styles.searchSection}>
        <div className={styles.searchContainer}>
          <SearchIcon className={styles.searchIcon} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                handleSearchSubmit(e);
              }
            }}
            placeholder={
              selectedCourse
                ? `Search notes in ${selectedCourse}...`
                : "Search all notes..."
            }
            className={styles.searchInput}
          />
        </div>
      </section>

      {/* For paid users - promote MyComrade AI chat */}
      <div className={styles.featuredContent}>
        <div className={styles.myComradePromo}>
          <div className={styles.promoContent}>
            <div className={styles.promoIcon}>
              <AutoAwesome className={styles.starIcon} />
              <Psychology className={styles.aiIcon} />
            </div>
            <h2>Meet MyComrade - Your AI Study Partner</h2>
            <p>
              Get instant help with your studies, ask questions, and receive
              personalized explanations from our advanced AI assistant.
            </p>

            <div className={styles.comradeFeatures}>
              <div className={styles.featureItem}>
                <Speed />
                <span>Instant Responses</span>
              </div>
              <div className={styles.featureItem}>
                <EmojiObjects />
                <span>Detailed Explanations</span>
              </div>
              <div className={styles.featureItem}>
                <QuestionAnswer />
                <span>{getChatLimit()} chats/month</span>
              </div>
            </div>

            {userTier !== "Free" && (
              <button
                onClick={() => router.push("/dashboard/chat")}
                className={styles.chatButton}
              >
                <Chat /> Chat with MyComrade
              </button>
            )}
            {userTier === "Free" && (
              <button
                onClick={() => router.push("/dashboard/chat-upgrade")}
                className={styles.chatButton}
              >
                <Chat /> Upgrade for MyComrade
              </button>
            )}
          </div>

          <div className={styles.comradeExample}>
            <div className={styles.exampleChat}>
              <div className={styles.userMessage}>
                <p>Can you explain the concept of photosynthesis?</p>
              </div>
              <div className={styles.aiMessage}>
                <AutoAwesome className={styles.messageIcon} />
                <p>
                  Photosynthesis is the process by which plants convert light
                  energy into chemical energy. The process takes place in the
                  chloroplasts, specifically using chlorophyll, the green
                  pigment involved in photosynthesis...
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Advertisement - Only show for Free users */}
  {userTier === "Free" && (
        <section className={styles.adSection}>
          <div className={`${styles.adBanner} ${styles.bottomAd}`}>
            <p>Unlock premium features and remove ads!</p>
            <Link href="/dashboard/upgrade" className={styles.adButton}>
              Start 30-Day Free Trial
            </Link>
          </div>
        </section>
      )}

      {/* Brand Section */}
      <section className={styles.brandSection}>
        <h2>
          My<span className={styles.accentText}>Notes</span>
        </h2>
        <p>Empowering students through collaborative learning</p>
      </section>
    </div>
    
  );
};

export default Dashboard;
