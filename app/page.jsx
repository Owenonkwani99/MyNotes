import React from 'react'
import { FadeInScrollWrapper } from '../components/FramerMotion';
import Head from 'next/head';

//Imported Components
import Header from '../components/Header';
import Footer from '../components/Footer';
import LandingPage from '../components/LandingPage';
import Features from '../components/Features';
import Scholar from '../components/Scholar';
import PromoCard from '../components/PromoCard';
import Pricing from '../components/Pricing';
import FAQs from '../components/FAQs';
import Form from '../components/Form';


const Index = () => {
    return (
        <>
            <Head>
                <title>MyNotes</title>
                <meta name="description" content="Help others study as you earn!" />
                <meta name="google-site-verification" content="jePrGdgNm32FA-T7YgtJCk6nFasmlx23qSBiEigg-9E" />
                <link rel="icon" href="/favicon.ico" />
            </Head>
            <Header />
            <FadeInScrollWrapper>
                <LandingPage />
            </FadeInScrollWrapper>
            <Features/>
            <Scholar/>
            <PromoCard/>
            <Pricing/>
            <FAQs/>
            <Form/>
            <Footer />
        </>
    );

};

export default Index;
