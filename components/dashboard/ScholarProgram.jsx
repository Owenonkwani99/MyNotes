import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import styles from '../../assets/styles/dashboard/scholarprogram.module.css';

// MUI Icons
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';
import SchoolIcon from '@mui/icons-material/School';
import PaidIcon from '@mui/icons-material/Paid';
import QuestionAnswerIcon from '@mui/icons-material/QuestionAnswer';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';

const ScholarProgram = () => {
  const [expandedFaq, setExpandedFaq] = useState(null);

  const router = useRouter();
  const scholarFaqs = [
    {
      question: "How much can I earn?",
      answer: "Earnings vary based on the quality and popularity of your notes. Top contributors earn between Kes. 3,000 - 10,000 per semester."
    },
    {
      question: "How do I get paid?",
      answer: "Payments are made via M-Pesa on a monthly basis, provided you've reached the minimum payout threshold of Kes. 500."
    },
    {
      question: "Can I participate as a Free User?",
      answer: "The Scholar Program is exclusively available to Pro users (B Student and A Student plans). Upgrade today to start earning!"
    }
  ];

  const handleFaqClick = (index) => {
    setExpandedFaq(expandedFaq === index ? null : index);
  };

  return (
    <section className={styles.scholarSection}>
      <div className={styles.scholarHeader}>
        <MonetizationOnIcon className={styles.scholarIcon} />
        <h2>Earn Money by Sharing Your Notes!</h2>
      </div>
      
      <div className={styles.scholarIntro}>
        <p>Join our Scholar Program and turn your study materials into income!</p>
      </div>

      <div className={styles.howItWorks}>
        <h3><SchoolIcon /> How It Works</h3>
        <ol className={styles.stepsList}>
          <li>Upload your notes and past papers</li>
          <li>Earn royalties when Pro Users download or bookmark your content</li>
          <li>Grow your earnings by uploading more high-quality notes</li>
        </ol>
      </div>

      <div className={styles.planComparison}>
        <h3>Why Upgrade?</h3>
        <div className={styles.plans}>
          <div className={styles.planCard}>
            <div className={styles.planHeader}>
              <h4>B Student</h4>
              <div className={styles.pricingSection}>
                <div className={styles.price}>
                  <span className={styles.currency}>Kes</span>
                  <span className={styles.amount}>135</span>
                  <span className={styles.period}>/month</span>
                </div>
              </div>
            </div>
            <ul className={styles.featuresList}>
              <li><CheckCircleIcon /> Upload notes</li>
              <li><CheckCircleIcon /> Download up to 30 documents/month</li>
              <li><CheckCircleIcon /> Bookmark notes</li>
              <li><CheckCircleIcon /> Basic chat (30 chats/month)</li>
            </ul>
            <Link href="/dashboard/upgrade" className={styles.upgradeButton}>
              Upgrade to B Student
            </Link>
          </div>
          <div className={`${styles.planCard} ${styles.featured}`}>
            <div className={styles.planHeader}>
              <h4>A Student</h4>
              <div className={styles.pricingSection}>
                <div className={styles.price}>
                  <span className={styles.currency}>Kes</span>
                  <span className={styles.amount}>165</span>
                  <span className={styles.period}>/month</span>
                </div>
                <div className={styles.semesterPricing}>
                  <span className={styles.semesterLabel}>Semester Plan:</span>
                  <span className={styles.semesterPrice}>Kes 450</span>
                  <span className={styles.savingsTag}>Save Kes 90</span>
                </div>
              </div>
            </div>
            <ul className={styles.featuresList}>
              <li><CheckCircleIcon /> Upload notes</li>
              <li><CheckCircleIcon /> Unlimited downloads</li>
              <li><CheckCircleIcon /> Full chat access</li>
              <li><CheckCircleIcon /> Advanced search</li>
              <li><CheckCircleIcon /> Ad-free experience</li>
            </ul>
            <Link href="/dashboard/upgrade" className={`${styles.upgradeButton} ${styles.primary}`}>
              Upgrade to A Student
            </Link>
          </div>
        </div>
      </div>

      <div className={styles.testimonial}>
        <PaidIcon className={styles.testimonialIcon} />
        <blockquote>
          "I've earned over Kes. 5,000 this semester just by sharing my notes!"
          <footer>– Jane, University of Nairobi</footer>
        </blockquote>
      </div>

      <div className={styles.faqSection}>
        <h3><QuestionAnswerIcon /> Frequently Asked Questions</h3>
        <div className={styles.faqList}>
          {scholarFaqs.map((faq, index) => (
            <div 
              key={index} 
              className={`${styles.faqItem} ${expandedFaq === index ? styles.expanded : ''}`}
              onClick={() => handleFaqClick(index)}
            >
              <h4>{faq.question}</h4>
              <p className={styles.faqAnswer}>{faq.answer}</p>
            </div>
          ))}
        </div>
      </div>

      <div className={styles.scholarFooter}>
        <h3>Start earning today! Upgrade to a Pro plan now.</h3>
        <div className={styles.footerCta}>
          <Link href="/dashboard/upgrade" className={styles.upgradeButton}>
            Upgrade to B Student
          </Link>
          <Link href="/dashboard/upgrade" className={`${styles.upgradeButton} ${styles.primary}`}>
            Upgrade to A Student
          </Link>
        </div>
      </div>
    </section>
  );
};

export default ScholarProgram; 