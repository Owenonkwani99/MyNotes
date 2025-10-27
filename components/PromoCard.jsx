import React from 'react';
import Image from 'next/image';
import styles from '../assets/styles/promocard.module.css';
import LinkPro from '../assets/images/linkpro.svg';

const PromoCard = () => {
    return(
        <div className={styles.promoCard}>
            <div className={styles.promoCardContent}>
                <div className={styles.promoCardDetails}>
                    <h1>Try Pro for Free</h1>
                    <p>Get unlimited access to all features for free for 7 days</p>
                    <p className={styles.noPayment}>*No Payment Required</p>  
                </div>
                <Image src={LinkPro} alt='Link Icon'  />
            </div>
        </div>
    )
}

export default PromoCard;