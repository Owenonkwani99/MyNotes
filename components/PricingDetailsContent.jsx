import React from "react";
import Image from "next/image";
import styles from '../assets/styles/pricing.module.css';
import PricingTick from '../assets/images/pricingtick.svg';

const PricingDetailsContent = ({ text }) => {
    return (
        <div className={styles.pricingDetailsContent}>
            <Image src={PricingTick} alt='Tick Icon' />
            <p>{text}</p>
        </div>
    );
};

export default PricingDetailsContent;
