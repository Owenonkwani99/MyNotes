import React, { useState } from 'react';
import styles from '../../assets/styles/dashboard/scholarOnboarding.module.css';
import { motion, AnimatePresence } from 'framer-motion';
import {
  School,
  MonetizationOn,
  Assignment,
  CheckCircle,
  ArrowForward,
} from '@mui/icons-material';

const OnboardingFlow = ({ onComplete }) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);

  const steps = [
    {
      title: "Welcome to Scholar Program",
      icon: <School className={styles.stepIcon} />,
      content: (
        <>
          <p>Share your knowledge and earn from every download and bookmark.</p>
          <div className={styles.earningExample}>
            <MonetizationOn className={styles.earningIcon} />
            <div className={styles.exampleText}>
              <p>Example Earning Potential:</p>
              <h3>100 downloads = Kes. 1,500</h3>
            </div>
          </div>
        </>
      )
    },
    {
      title: "How You Earn",
      icon: <MonetizationOn className={styles.stepIcon} />,
      content: (
        <div className={styles.earningsBreakdown}>
          <div className={styles.earningGrid}>
            <div className={styles.earningCard}>
              <h4>Downloads</h4>
              <p>A Student: <strong>Kes. 15</strong></p>
              <p>B Student: <strong>Kes. 10</strong></p>
            </div>
            <div className={styles.earningCard}>
              <h4>Bookmarks</h4>
              <p>A Student: <strong>Kes. 10</strong></p>
              <p>B Student: <strong>Kes. 5</strong></p>
            </div>
          </div>
        </div>
      )
    },
    {
      title: "Quality Guidelines",
      icon: <Assignment className={styles.stepIcon} />,
      content: (
        <div className={styles.guidelines}>
          <h3>What Makes Great Notes?</h3>
          <ul className={styles.guidelinesList}>
            <li><CheckCircle /> Clear, organized content</li>
            <li><CheckCircle /> Proper citations and references</li>
            <li><CheckCircle /> Detailed explanations</li>
            <li><CheckCircle /> Visual aids when possible</li>
            <li><CheckCircle /> Regular updates</li>
          </ul>
        </div>
      )
    }
  ];

  const handleNext = () => {
    if (currentStep < steps.length) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleComplete = async () => {
    setIsLoading(true);
    try {
      await onComplete();
    } catch (error) {
      console.error('Error completing onboarding:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={styles.onboardingContainer}>
      <motion.div 
        className={styles.onboardingCard}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className={styles.stepIndicator}>
          {steps.map((_, index) => (
            <div 
              key={index}
              className={`${styles.stepDot} ${currentStep > index ? styles.completed : ''} ${currentStep === index + 1 ? styles.active : ''}`}
            />
          ))}
        </div>

        <AnimatePresence mode='wait'>
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className={styles.stepContent}
          >
            {steps[currentStep - 1].icon}
            <h1>{steps[currentStep - 1].title}</h1>
            {steps[currentStep - 1].content}
          </motion.div>
        </AnimatePresence>

        <div className={styles.navigationButtons}>
          {currentStep < steps.length ? (
            <button 
              className={styles.nextButton}
              onClick={handleNext}
            >
              Next <ArrowForward />
            </button>
          ) : (
            <button 
              className={styles.getStartedButton}
              onClick={handleComplete}
              disabled={isLoading}
            >
              {isLoading ? 'Setting up...' : 'Get Started'} <MonetizationOn />
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default OnboardingFlow; 