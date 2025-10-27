import React from "react";
import Image from "next/image";
import styles from '../assets/styles/pricing.module.css';
import PricingTick from '../assets/images/pricingtick.svg';
import PricingDetailsContent from "./PricingDetailsContent";

const Pricing = () => {
    return(
        <div id="pricing" className={styles.pricing}>
            <h1>Pricing</h1>
            <div className={styles.pricingContainer}>
                <div className={styles.pricing1}>
                    <h2>Free</h2>
                    <div className={styles.pricingCost}>
                        <h3>Kes.</h3>
                        <h1>0</h1>
                        <p>/mo</p>
                    </div>
                    <button>Get Started</button>
                    <div className={styles.pricingDetails}>
                        <PricingDetailsContent text="Basic search with limited filter" />
                        <PricingDetailsContent text="Limted access to notes" />
                        <PricingDetailsContent text="Non-intrusive Ads" />
                        <PricingDetailsContent text="Download feature unavailable" />
                        <PricingDetailsContent text="Chat feature unavailable" />
                    </div>
                </div>
                <div className={styles.pricing2}>
                    <div className={styles.popular}>
                        <h2>B Student</h2>
                        <p>Popular</p>
                    </div>
                    
                    <div className={styles.pricingCost}>
                        <h3>Kes.</h3>
                        <h1>165</h1>
                        <p>/mo</p>
                    </div>
                    <button>Upgrade Plan</button>
                    <div className={styles.pricingDetails}>
                        <PricingDetailsContent text="Limited download upto 30 documents/mo" />
                        <PricingDetailsContent text="Bookmark & Save notes for later" />
                        <PricingDetailsContent text="Reduced Ads compared to Free Plan" />
                        <PricingDetailsContent text="Basic chat feature: 5 chats/mo" />
                        <PricingDetailsContent text="Limited access to premium notes" />
                    </div>
                </div>
                <div className={styles.pricing3}>
                    <h2>A Student</h2>
                    <div className={styles.pricingCost}>
                        <h3>Kes.</h3>
                        <h1>300</h1>
                        <p>/mo</p>
                    </div>
                    < div className={styles.pricingAdd}>
                        <button>Go Pro</button>
                        <p> or </p>
                        <button className={styles.semPrice}>Go Premium</button>
                    </div>
                    <div className={styles.disclaimer}>*Premium pricing is <span style={{fontWeight:'700'}}>400/sem</span> with all benefits</div>
                    <div className={styles.pricingDetails}>
                        <PricingDetailsContent text="Unlimited downloads of notes" />
                        <PricingDetailsContent text="Bookmark & Save notes for later" />
                        <PricingDetailsContent text="Ad free experience" />
                        <PricingDetailsContent text="Full chat experience" />
                        <PricingDetailsContent text="Advanced search filters" />
                        <PricingDetailsContent text="Access to premium notes" />
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Pricing;