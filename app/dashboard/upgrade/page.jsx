import { redirect } from 'next/navigation';
import Head from 'next/head';
import styles from '../../assets/styles/upgrade.module.css';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CloseIcon from '@mui/icons-material/Close';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import WorkspacePremiumIcon from '@mui/icons-material/WorkspacePremium';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import DiamondIcon from '@mui/icons-material/Diamond';
import { getServerUser } from '@/lib/auth';

export default async function UpgradePage({ searchParams }) {
  const { user } = await getServerUser();
  // Get billingCycle from searchParams or default to 'yearly'
  const billingCycle = searchParams?.cycle === 'monthly' ? 'monthly' : 'yearly';

  if (!user) {
    redirect('/login');
  }

  const userTier =
    user?.Tier?.name ||
    user?.tier?.name ||
    user?.tier_id ||
    user?.userTier ||
    user?.tier ||
    'Free';

  const plans = [
    {
      id: 'Free',
      name: 'Free',
      icon: <CloseIcon />,
      price: { monthly: 0, yearly: 0 },
      description: 'Basic access with limited features',
      features: [
        { name: 'Preview notes (3 minutes only)', included: true },
        { name: 'Limited search functionality', included: true },
        { name: 'Basic bookmarking', included: true },
        { name: 'Ad-supported experience', included: true },
        { name: 'Download notes', included: false },
        { name: 'Unlimited note views', included: false },
        { name: 'Upload your own notes', included: false },
        { name: 'Earn from your uploaded notes', included: false },
      ],
      buttonText: 'Current Plan',
      recommended: false,
      color: '#666',
    },
    {
      id: 'B Student',
      name: 'B Student',
      icon: <WorkspacePremiumIcon />,
      price: { monthly: 135, yearly: 1377 },
      description: 'Full access to all notes and features',
      features: [
        { name: 'Unlimited note views', included: true },
        { name: 'Download all notes', included: true },
        { name: 'Advanced search filters', included: true },
        { name: 'Ad-free experience', included: true },
        { name: 'Upload your own notes', included: true },
        { name: 'Earn from your uploaded notes', included: true },
        { name: 'Offline access to saved notes', included: true },
        { name: 'Priority customer support', included: false },
      ],
      buttonText: 'Upgrade Now',
      recommended: true,
      color: 'var(--accent-lime)',
    },
    {
      id: 'A Student',
      name: 'A Student',
      icon: <DiamondIcon />,
      price: { monthly: 165, yearly: 1683 },
      description: 'Premium features plus enhanced earning potential',
      features: [
        { name: 'All B Student features', included: true },
        { name: 'Higher earnings on uploaded notes', included: true },
        { name: 'Featured placement for your notes', included: true },
        { name: 'Priority customer support', included: true },
        { name: 'AI-powered study recommendations', included: true },
        { name: 'Access to exclusive webinars', included: true },
        { name: 'Collaboration tools', included: true },
        { name: 'Custom branding for your notes', included: true },
      ],
      buttonText: 'Upgrade to A Student',
      recommended: false,
      color: '#e6c200',
    },
  ];

  // SSR handler for plan selection
  function getPlanSelectUrl(planId) {
    if (userTier === planId) return null; // Already on this plan
    return `/dashboard/checkout?tier=${planId}&cycle=${billingCycle}`;
  }

  function getBackToDashboardUrl() {
    return '/dashboard';
  }

  function calculateSavings(plan) {
    if (plan.price.monthly === 0) return null;
    const monthlyCost = plan.price.monthly * 12;
    const yearlyCost = plan.price.yearly;
    return ((monthlyCost - yearlyCost) / monthlyCost * 100).toFixed(0);
  }

  return (
    <>
      <Head>
        <title>Upgrade Your Plan | MyNotes</title>
        <meta name="description" content="Upgrade to Premium or Scholar to unlock all features" />
      </Head>
      <div className={styles.upgradePage}>
        <div className={styles.header}>
          <a className={styles.backButton} href={getBackToDashboardUrl()}>
            <ArrowBackIcon /> Back to Dashboard
          </a>
        </div>
        <div className={styles.upgradeContainer}>
          <div className={styles.upgradeHeading}>
            <h1>Upgrade Your Experience</h1>
            <p>Choose the perfect plan to enhance your learning journey</p>
          </div>
          <div className={styles.billingToggle}>
            <span className={billingCycle === 'monthly' ? styles.active : ''}>Monthly</span>
            {/* Billing cycle toggle is not interactive in SSR, but you can link to ?cycle=monthly or ?cycle=yearly */}
            <a href="?cycle=monthly" className={billingCycle === 'monthly' ? styles.active : ''}>Monthly</a>
            <a href="?cycle=yearly" className={billingCycle === 'yearly' ? styles.active : ''}>Yearly <span className={styles.saveBadge}>Save up to 20%</span></a>
          </div>
          <div className={styles.plansContainer}>
            {plans.map((plan) => {
              const isCurrentPlan = userTier === plan.id;
              const savings = calculateSavings(plan);
              return (
                <div
                  key={plan.id}
                  className={`${styles.planCard} ${plan.recommended ? styles.recommended : ''} ${isCurrentPlan ? styles.currentPlan : ''}`}
                >
                  {plan.recommended && (
                    <div className={styles.recommendedBadge}>
                      <AutoAwesomeIcon /> Most Popular
                    </div>
                  )}
                  <div className={styles.planIcon} style={{ color: plan.color }}>
                    {plan.icon}
                  </div>
                  <h2 className={styles.planName}>{plan.name}</h2>
                  <div className={styles.planPrice}>
                    {plan.price[billingCycle] === 0 ? (
                      <span>Free</span>
                    ) : (
                      <>
                        <span className={styles.currency}>$</span>
                        <span className={styles.amount}>{plan.price[billingCycle]}</span>
                        <span className={styles.period}>/{billingCycle === 'monthly' ? 'month' : 'year'}</span>
                      </>
                    )}
                  </div>
                  {billingCycle === 'yearly' && savings && (
                    <div className={styles.savingsTag}>Save {savings}%</div>
                  )}
                  <p className={styles.planDescription}>{plan.description}</p>
                  {isCurrentPlan ? (
                    <button className={`${styles.planButton} ${styles.currentButton}`} disabled>Current Plan</button>
                  ) : (
                    <a
                      className={styles.planButton}
                      href={getPlanSelectUrl(plan.id)}
                      style={{ backgroundColor: plan.color }}
                    >
                      {plan.buttonText}
                    </a>
                  )}
                  <ul className={styles.featuresList}>
                    {plan.features.map((feature, idx) => (
                      <li key={idx} className={feature.included ? styles.included : styles.excluded}>
                        {feature.included ? (
                          <CheckCircleIcon className={styles.checkIcon} style={{ color: plan.color }} />
                        ) : (
                          <CloseIcon className={styles.closeIcon} />
                        )}
                        <span>{feature.name}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
}
