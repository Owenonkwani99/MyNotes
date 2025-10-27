import React from 'react';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import styles from '../assets/styles/faqItem.module.css';

const FAQItem = ({ question, answer, expanded, onToggle }) => {
    return (
        <div className={styles.faqItemContainer}>
            <div className={styles.faqQuestion} onClick={onToggle}>
                {question}
                {expanded ? <ExpandLessIcon className={styles.expandIcon}/> : <ExpandMoreIcon className={styles.expandIcon} />}
            </div>
            <div className={`${styles.faqAnswer} ${expanded ? styles.expanded : ''}`}>
                <div dangerouslySetInnerHTML={{ __html: answer }} />
            </div>
        </div>
    );
};

export default FAQItem;
