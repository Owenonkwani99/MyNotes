import React from 'react';
import Image from 'next/image';
import styles from '../assets/styles/scholar.module.css';
import MoneyBag from '../assets/images/moneybag.svg';


const Scholar = () => {
    return(
        <div id="scholar" className={styles.scholar}>
            <div className={styles.scholarContent}>
                <h1>Join The Scholar Program</h1>
                <p>Get paid everytime someone bookmarks or downloads your documents!</p>
                <div className={styles.scholarButton}>
                    <Image src={MoneyBag} alt='Money Bag Icon' />
                    <h3>Earn as you Share</h3>
                    <button>
                        Join Now
                    </button>
                </div>
            </div>
        </div>
    )
}

export default Scholar;