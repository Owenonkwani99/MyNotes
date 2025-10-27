
import '../assets/styles/globals.css';
import '@fontsource/poppins';
import { AuthProvider } from '../context/AuthContext';
import { ThemeProvider } from '../context/ThemeContext';

import styles from '../assets/styles/mainlayout.module.css';

export const metadata = {
    title: 'MyNotes',
    description: 'A modern notes and scholar platform',
    other: {
        'google-site-verification': 'jePrGdgNm32FA-T7YgtJCk6nFasmlx23qSBiEigg-9E',
    },
    link: [
        { rel: 'stylesheet', href: 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.10.377/pdf_viewer.min.css' },
    ],
};

export default function RootLayout({ children }) {
    
    return (
        <html lang="en">
            <body style={{ fontFamily: 'Poppins' }}>
                <AuthProvider>
                    <ThemeProvider>
                        <div className={styles.mainLayout}>
                            <div className={styles.main}>
                                {children}
                            </div>
                        </div>
                    </ThemeProvider>
                </AuthProvider>
                {/* PDF.js compatibility script */}
                <script src="/pdf-compat.js" strategy="beforeInteractive"></script>
            </body>
        </html>
    );
}
