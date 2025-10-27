"use client";

import { motion } from 'framer-motion';

const fadeInScroll = {
  hidden: { opacity: 0, y: 50 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: 'easeOut',
    },
  },
};

export const FadeInScrollWrapper = ({ children }) => {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true }}
      variants={fadeInScroll}
    >
      {children}
    </motion.div>
  );
};
