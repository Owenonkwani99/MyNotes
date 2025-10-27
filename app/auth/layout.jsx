import React from 'react';
import styles from '../../assets/styles/authlayout.module.css';
import '@fontsource/poppins';

const style = {
    fontFamily: 'Poppins',
}

const AuthLayout = ({ children }) => {
  return (
    <div className={styles.authContainer} style={style}>
        <div className={styles.authMain}>
            {children}
        </div>
    </div>
  );
};

export default AuthLayout;
