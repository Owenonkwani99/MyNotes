"use client";

import React, { useState } from 'react';
import styles from '../assets/styles/faqs.module.css';
import FAQItem from './FAQItem';

const FAQs = () => {
    const [expanded, setExpanded] = useState(null);

    const handleToggle = (panel) => {
        setExpanded(expanded === panel ? null : panel);
    };


    return (
        <div id="faqs" className={`${styles.faqsContainer} scroll-up`} >
            <h1>FAQs</h1>
            <FAQItem
                question="What is the Scholar Program?"
                answer="The <strong>Scholar Program</strong> is a way for students to earn money by sharing their notes and past papers on the platform. When Pro Users download or bookmark your uploaded content, you earn <strong>royalties</strong>. The more high-quality and popular your notes are, the more you can earn. To participate, you need to have a <strong>Pro account</strong> (B Student or A Student Plan)."
                expanded={expanded === 'panel1'}
                onToggle={() => handleToggle('panel1')}
            />
            <FAQItem
                question="How do I make money on this platform?"
                answer="You can make money by uploading high-quality notes and past papers to the platform. Here’s how it works: <br/><br/>
                        <strong>Upload Notes:</strong> Share your study materials through the “Upload” feature.<br/>
                        <strong>Earn Royalties:</strong> When Pro Users download or bookmark your notes, you earn money.<br/>
                        <strong>Grow Your Earnings:</strong> The more notes you upload and the more popular they become, the more you can earn.<br/><br/>
                        Note: Only Pro Users (B Student or A Student Plan) can participate in the Scholar Program."
                expanded={expanded === 'panel2'}
                onToggle={() => handleToggle('panel2')}
            />
            <FAQItem
                question="How do I get paid for my contributions?"
                answer="Once you’ve earned royalties through the Scholar Program, you can request a payout. Here’s how:<br/><br/>
                        <strong>Reach the Minimum Payout Threshold:</strong> Ensure your earnings meet the minimum payout amount (e.g., Kes. 500).<br/>
                        <strong>Request a Payout:</strong> Go to your account settings and click on the “Request Payout” button.<br/>
                        <strong>Choose a Payment Method:</strong> Select your preferred payment method (e.g., M-Pesa, bank transfer).<br/>
                        <strong>Receive Your Money:</strong> Payouts are processed within 48hrs, and you’ll receive your earnings directly."
                expanded={expanded === 'panel3'}
                onToggle={() => handleToggle('panel3')}
            />
            <FAQItem
                question="Is Premium better than Pro?"
                answer="<strong>Premium Plan:</strong><br/>
                        Kes. 400 for 3 months (approx. Kes. 133/month).<br/>
                        Best for students who want long-term access for a full semester.<br/>
                        <br/>
                        <strong>Pro Plan:</strong><br/>
                        Kes. 150 for 1 month.<br/>
                        Best for students who need short-term access during exams or specific projects.<br/>
                        <br/>
                        Both plans offer full access to all features, including unlimited downloads, advanced search, and ad-free browsing. Choose the plan that fits your study needs and budget!"
                expanded={expanded === 'panel4'}
                onToggle={() => handleToggle('panel4')}
            />
        </div>
    );
};

export default FAQs;
