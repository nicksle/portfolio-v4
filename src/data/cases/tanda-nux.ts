import activation1 from '@/assets/cases/tanda-nux/activation-1.webp'
import activation2 from '@/assets/cases/tanda-nux/activation-2.webp'
import bank1 from '@/assets/cases/tanda-nux/bank-1.webp'
import bank2 from '@/assets/cases/tanda-nux/bank-2.webp'
import carousel1 from '@/assets/cases/tanda-nux/carousel-1.webp'
import carousel2 from '@/assets/cases/tanda-nux/carousel-2.webp'
import cover from '@/assets/cases/tanda-nux/cover.webp'
import create1 from '@/assets/cases/tanda-nux/create-1.webp'
import create2 from '@/assets/cases/tanda-nux/create-2.webp'
import create3 from '@/assets/cases/tanda-nux/create-3.webp'
import create4 from '@/assets/cases/tanda-nux/create-4.webp'
import email1 from '@/assets/cases/tanda-nux/email-1.webp'
import funnel from '@/assets/cases/tanda-nux/funnel.webp'
import kyc1 from '@/assets/cases/tanda-nux/kyc-1.webp'
import kyc2 from '@/assets/cases/tanda-nux/kyc-2.webp'
import kyc3 from '@/assets/cases/tanda-nux/kyc-3.webp'
import kycfail1 from '@/assets/cases/tanda-nux/kycfail-1.webp'
import kycfail2 from '@/assets/cases/tanda-nux/kycfail-2.webp'
import kycfail3 from '@/assets/cases/tanda-nux/kycfail-3.webp'
import kycfail4 from '@/assets/cases/tanda-nux/kycfail-4.webp'
import kycstall1 from '@/assets/cases/tanda-nux/kycstall-1.webp'
import kycstall2 from '@/assets/cases/tanda-nux/kycstall-2.webp'
import kycstall3 from '@/assets/cases/tanda-nux/kycstall-3.webp'
import leave1 from '@/assets/cases/tanda-nux/leave-1.webp'
import leave2 from '@/assets/cases/tanda-nux/leave-2.webp'
import leave3 from '@/assets/cases/tanda-nux/leave-3.webp'
import login1 from '@/assets/cases/tanda-nux/login-1.webp'
import login2 from '@/assets/cases/tanda-nux/login-2.webp'
import login3 from '@/assets/cases/tanda-nux/login-3.webp'
import logistics from '@/assets/cases/tanda-nux/logistics.webp'
import persona1 from '@/assets/cases/tanda-nux/persona-1.webp'
import persona2 from '@/assets/cases/tanda-nux/persona-2.webp'
import persona3 from '@/assets/cases/tanda-nux/persona-3.webp'
import phone1 from '@/assets/cases/tanda-nux/phone-1.webp'
import phone2 from '@/assets/cases/tanda-nux/phone-2.webp'
import profile1 from '@/assets/cases/tanda-nux/profile-1.webp'
import profile2 from '@/assets/cases/tanda-nux/profile-2.webp'
import signup from '@/assets/cases/tanda-nux/signup.webp'

import type { CaseStudyData } from '../cases'

/**
 * TANDA, new user experience: ported from the case study on nkle.design
 * (V2, src/components/Pages/Tanda/CaseStudy1). The copy is V2's, as written.
 * V2's Solutions and Retrospective were still placeholders there, and are
 * here too (marked PLACEHOLDER).
 */
export const TANDA_NUX: CaseStudyData = {
  title: 'Improving user education and building trust during onboarding to increase user growth',
  meta: '2023 · User growth',
  summary:
    'Through this project, we streamlined the sign-up and onboarding experience to reduce drop-off and improve user activation. By simplifying the account creation flow and clearly highlighting our product\u2019s value propositions, we lowered barriers to entry and encouraged more users to complete the process. Updating our new user experience with a late-binding onboarding approach allowed us to guide users more effectively, educate them on key features, and build trust from the start.',
  impact: [
    { figure: '48%', label: 'User sign up' },
    { figure: '32%', label: 'Activation rate' },
    { figure: '24%', label: 'Support inquiries' },
  ],
  cover: cover,
  chapters: [
    {
      id: 'challenge', name: 'The Challenge', meta: 'Problem',
      lede: 'Defining the problem and setting goals.',
      body: [],
      images: [],
      blocks: [
        {
          kind: 'figure', label: 'The problem', src: funnel, alt: 'Onboarding funnel drop-off chart showing conversion from app download to activation',
          body: [
            'Our analytics showed a major drop-off between installation and account creation. Despite high app downloads, many users didn\u2019t complete sign-up.',
            'Of those who did sign up, many failed to activate \u2014 stalling during onboarding and missing key product actions. This pointed to deeper issues in how we introduced the product and guided users early on.',
          ],
        },
        {
          kind: 'tiles', items: [
            { index: '01', title: 'Sign up rate', label: 'High drop-off', body: ['Only 30% of users who downloaded the app completed sign-up.', 'Friction from our email-only flow and unclear verification may have caused early abandonment.'] },
            { index: '02', title: 'Activation rate', label: 'High drop-off', body: ['Of the users who signed up, only 25% of those users completed on boarding to be an activated user.', 'This metrics shows that users may have a difficult time interacting with our product.'] },
            { index: '03', title: 'On boarding time', label: 'Long completion time', body: ['Average time to complete on boarding was over 24 hours.', 'There are issues within our on boarding flow causing the process to take longer than desired.'] },
          ],
        },
        { kind: 'rule' },
        {
          kind: 'text', label: 'Goals', body: [
            'Our primary goal was to improve the NUX so we could grow our active user base and learn from their behavior. By increasing activation, we\u2019d not only retain more users, but also gather richer insights to guide product decisions and drive long-term growth.',
            'In order to reach this goal, we mapped out our KPIs as business goals, and also laid out what our perceived user goals were:',
          ],
        },
        {
          kind: 'columns', columns: [
            {
              label: 'Business goals', items: [
                { index: '01', title: 'Increase sign up conversion', label: 'KPI: % of downloads that complete sign up', body: ['Target: +50% increase.', 'We want to get more users to complete the account creation flow successfully.'] },
                { index: '02', title: 'Analytics review', label: 'KPI: % of users completing onboarding milestones', body: ['Target: +50% increase.', 'We want to drive more users to complete onboarding and engage with key features.'] },
                { index: '03', title: 'Reduce support load', label: 'KPI: % of support tickets related to NUX', body: ['Target: \u221250% decrease.', 'We want to lower the volume of onboarding-related support requests as an indicator of increased product understanding.'] },
              ],
            },
            {
              label: 'User goals', items: [
                { index: '01', title: 'Understand product value', label: 'Understand what TANDA provides', body: ['Users want to understand what TANDA can do for them before they fully commit to on boarding.'] },
                { index: '02', title: 'Access to value', label: 'Quickly access core functionality', body: ['Users want to easily access the funds cash functionality of TANDA once they\u2019ve signed up.'] },
                { index: '03', title: 'Have trust in the platform', label: 'Community built on trust', body: ['As a financial platform, users want to be sure they can trust TANDA with their sensitive information.'] },
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'research', name: 'Research', meta: 'Discovery',
      lede: 'Developing key insights through user research.',
      body: ['Our research process involved multiple methodologies to gather comprehensive insights about user needs and pain points.'],
      images: [],
      blocks: [
        {
          kind: 'study', index: '01', method: 'Audit', title: 'User flow audit',
          body: 'We conducted a comprehensive walkthrough of the existing sign-up and onboarding experience.',
          bullets: ['Collected internal feedback from design, product, and engineering', 'Identified gaps in flow, inconsistent patterns, and possible pain points'],
          items: [
            { title: 'Sign up screen', images: [{ src: signup, alt: 'Sign up screen' }], notes: [
              { title: 'Missed value proposition opportunity', body: 'Extra screen space is available but standing alone. This area could showcase key product benefits or elaborate onboarding expectations instead.' },
              { title: 'No clear primary CTA', body: 'Sign-up and log-in buttons have equal visual weight. Prioritize signing up with visual hierarchy since most visitors are new users.' },
            ] },
            { title: 'Phone verification', images: [{ src: phone1, alt: 'Phone verification 1' }, { src: phone2, alt: 'Phone verification 2' }], notes: [
              { title: 'Removed redundant verification', body: 'Phone verification added clarity without technical necessity.' },
              { title: 'Simplified information', body: 'One verification prompt is sufficient for account creation; we eliminated this step to streamline onboarding.' },
            ] },
            { title: 'Create account', images: [{ src: create1, alt: 'Create account 1' }, { src: create2, alt: 'Create account 2' }, { src: create3, alt: 'Create account 3' }, { src: create4, alt: 'Create account 4' }], notes: [
              { title: 'Information overload', body: 'Requesting too many fields simultaneously interfered with the primary names (first name, last name, email, password) overwhelms users at a critical moment. Split into disclosure\u2014splitting inputs across multiple steps\u2014would improve completion rates.' },
              { title: 'Ambiguous input purpose', body: 'Email field won\u2019t make fields lack context. Users may be unclear whether they\u2019re creating an account, creating an established account, creating hesitation at a critical moment.' },
              { title: 'Delayed email verification', body: 'Email verification was not verified until weeks after sign-up and before using the product. Delaying the onboarding. This creates a fragmented experience and addresses user frustration when addresses when stakes are lower.' },
              { title: 'Profile picture upload', body: 'Requesting a profile picture during signup adds friction. Users are unfamiliar with understanding its platform importance, resulting in incomplete profiles.' },
              { title: 'Non-essential fields', body: 'Legal agreement and job title inputs aren\u2019t required for account creation. Deferring these optional fields to post-signup would reduce friction and allows users to reach core functionality faster.' },
            ] },
            { title: 'Onboarding: carousel', images: [{ src: carousel1, alt: 'Onboarding carousel 1' }, { src: carousel2, alt: 'Onboarding carousel 2' }], notes: [
              { title: 'Overwhelming step count', body: 'Six onboarding tasks listed upfront may users experience any product view. A shorter introduction with progressive disclosure will reduce abandonment and create momentum.' },
              { title: 'Fragmented email verification', body: 'Email verification occurs during onboarding after initial input during signup. This pattern cause confusion and delays addressing critical emails.' },
              { title: 'Action before value', body: 'Users are asked to complete tasks before experiencing what those tasks unlock and why those actions matter. Reordering actions so users taste value would increase engagement.' },
              { title: 'Unclear progression logic', body: 'The numbered carousel doesn\u2019t require prior completion to create confusion. Without full information. The entire carousel needs dependencies and flow.' },
            ] },
            /* V2's notes here were still placeholders; the screens come over without them */
            { title: 'User activation: join circle flow', images: [{ src: activation1, alt: 'User activation 1' }, { src: activation2, alt: 'User activation 2' }] },
            { title: 'Onboarding: link bank', images: [{ src: bank1, alt: 'Link bank 1' }, { src: bank2, alt: 'Link bank 2' }], notes: [
              { title: 'Third-party integration', body: 'Bank linking is handled through Plaid, a trusted third-party provider. This outsources security and compliance but fragments the user experience.' },
            ] },
            { title: 'Onboarding: email verification', images: [{ src: email1, alt: 'Email verification' }], notes: [
              { title: 'Misplaced verification step', body: 'Email verification should occur immediately after input during account creation, not post-onboarding. Early verification catches invalid addresses when stakes are lower.' },
              { title: 'Missing error states', body: 'No clear indicators for resend or pending verification. Users can\u2019t easily resend codes or troubleshoot delays, causing frustration and abandonment.' },
            ] },
            { title: 'Onboarding: KYC flow', images: [{ src: kyc1, alt: 'KYC flow 1' }, { src: kyc2, alt: 'KYC flow 2' }, { src: kyc3, alt: 'KYC flow 3' }], notes: [
              { title: 'Missing context and purpose', body: 'Users are dropped into forms without explanation of what\u2019s being collected or why. Upfront clarity and demonstrated value would reduce anxiety and incentivize thorough data entry.' },
              { title: 'Single-page form overload', body: 'All KYC fields appear on one screen, creating cognitive overload. Breaking this into smaller, logical steps would improve completion rates.' },
              { title: 'Insufficient trust for sensitive data', body: 'Requesting SSN without demonstrated value. Users haven\u2019t experienced platform benefit to justify sharing sensitive information.' },
              { title: 'Unexplained document requests', body: 'Additional document uploads lack context and reason for verification fails. Users need to understand what information is required and how it will be used.' },
            ] },
            { title: 'Onboarding: KYC fail states', images: [{ src: kycfail1, alt: 'KYC fail state 1' }, { src: kycfail2, alt: 'KYC fail state 2' }, { src: kycfail3, alt: 'KYC fail state 3' }, { src: kycfail4, alt: 'KYC fail state 4' }], notes: [
              { title: 'Unclear state communication', body: 'Rejection and review states look similar. Users don\u2019t understand what went wrong, what specific issues to fix or what actions they can take.' },
              { title: 'Misleading timeline expectation', body: 'Stating 1-3 business days for reviews takes typically complete within an hour discourages users and increases abandonment.' },
            ] },
          ],
        },
        {
          kind: 'study', index: '02', method: 'Recordings', title: 'UX session recordings',
          body: 'We reviewed recordings of real user interactions to observe behavior patterns.',
          bullets: ['Noted hesitation points, rage clicks, and moments of exit', 'Mapped common interaction breakdowns and where friction occurred'],
          items: [
            { title: 'Log in button misleading new users', images: [{ src: login1, alt: 'Misleading login 1' }, { src: login2, alt: 'Misleading login 2' }, { src: login3, alt: 'Misleading login 3' }], notes: [
              { title: 'New users defaulted to \u201cLog in\u201d', body: 'Most new users arrived toward \u201cLog In\u201d rather than \u201cSign Up,\u201d indicating unclear button hierarchy.' },
              { title: 'Login page mistaken for sign-up', body: 'Users entered new credentials expecting to sign up from the login page, then dropped off when it failed.' },
            ] },
            { title: 'Users continue past profile picture field', images: [{ src: profile1, alt: 'Profile picture 1' }, { src: profile2, alt: 'Profile picture 2' }], notes: [
              { title: 'Low engagement with profile picture CTA', body: 'Most users ignored the profile picture prompt at the top of account creation, suggesting low visibility or unclear value proposition.' },
              { title: 'Rushed or dismissive behavior', body: 'Users who did engage either selected random images or immediately skipped, indicating they didn\u2019t understand the relevance of profile pictures for community participation.' },
            ] },
            { title: 'Users leave home screen during onboarding', images: [{ src: leave1, alt: 'Leaving onboarding 1' }, { src: leave2, alt: 'Leaving onboarding 2' }, { src: leave3, alt: 'Leaving onboarding 3' }], notes: [
              { title: 'Non-sticky onboarding scrolls away', body: 'The onboarding carousel lives at the top screen scrolls away with content, causing users to naturally explore the feed below.' },
              { title: 'Unclear blocking alerts', body: 'When users try joining circles without verification, error messages don\u2019t explain that onboarding is incomplete, leaving them unable to understand why actions failed.' },
              { title: 'Unrestricted navigation creates false progress', body: 'Users can freely navigate to Browse Circles before completing onboarding, suggesting these features are accessible when they\u2019re actually blocked.' },
            ] },
            { title: 'KYC flow causing onboarding bottleneck', images: [{ src: kycstall1, alt: 'KYC bottleneck 1' }, { src: kycstall2, alt: 'KYC bottleneck 2' }, { src: kycstall3, alt: 'KYC bottleneck 3' }], notes: [
              { title: 'SSN request triggers drop-off', body: 'Users breeze through input fields, but exit the page when they encounter SSN field. Even users who reach this step leave without submitting any information.' },
              { title: 'Pending status ends engagement', body: 'When KYC enters pending state, 95% of users leave the app and don\u2019t return because they can\u2019t access other features while locked.' },
              { title: 'Locked steps create dead end', body: 'Users who skip identity verification are blocked in subsequent steps (Link Bank) blocked, forcing them back to complete entire onboarding carousel, and leave the app.' },
            ] },
          ],
        },
        {
          kind: 'study', index: '03', method: 'Interviews', title: 'User interviews',
          body: 'We were able to conduct live on boarding sessions with users to directly view them completing our NUX. During these sessions we just observed the users and were able to ask probing questions after.',
          items: [
            { title: 'Logistics', images: [{ src: logistics, alt: 'Interview logistics and session setup' }] },
            { title: 'Persona 1', images: [{ src: persona1, alt: 'First user persona' }] },
            { title: 'Persona 2', images: [{ src: persona2, alt: 'Second user persona' }] },
            { title: 'Persona 3', images: [{ src: persona3, alt: 'Third user persona' }] },
          ],
        },
        {
          kind: 'study', index: '04', method: 'Benchmarking', title: 'Competitive analysis',
          body: 'We benchmarked onboarding flows from successful apps in fintech and adjacent industries.',
          bullets: ['Focused on sign-up entry points, KYC timing, trust-building, and feature education', 'Pulled inspiration from best practices and patterns in user-first flows'],
        },
        { kind: 'rule' },
        {
          kind: 'text', label: 'Key insights', body: ['Through our research, we identified several key insights that would guide our design decisions and help us create a more effective and user-friendly platform.'],
        },
        {
          kind: 'tiles', items: [
            { index: '01', title: 'Technical friction was causing early exits', label: 'Insight', body: ['Session timeouts, Firebase auth failures, and confusing error states created trust-breaking moments before users could even see the product.'] },
            { index: '02', title: 'The sign-up flow asked too much, too soon', label: 'Insight', body: ['Email-only sign-up, unclear profile picture requirements, and early KYC requests created unnecessary friction. Users hadn\u2019t yet seen the product\u2019s value, so the asks felt premature.'] },
            { index: '03', title: 'Users didn\u2019t know what to do after signing up', label: 'Insight', body: ['Once in the app, many users were unsure how to proceed. There was no clear guidance, orientation, or milestone structure to show what success looked like.'] },
          ],
        },
      ],
    },
    {
      id: 'strategy', name: 'Strategy', meta: 'Approach',
      lede: 'Planning a phased, principle-driven approach.',
      body: ['Based on our research findings, we developed a comprehensive strategy focused on reducing friction and improving user confidence throughout the onboarding experience. Our approach centered on three key pillars that would guide our design decisions and implementation priorities.'],
      images: [],
      blocks: [
        {
          kind: 'tiles', label: 'Pillars', items: [
            { index: '01', title: 'Build trust', label: 'Legitimacy & data transparency', body: ['Establish user confidence through clear communication about data collection, transparent processes, and demonstrating platform legitimacy from the start.'] },
            { index: '02', title: 'Build motivation', label: 'Understanding value & incentives', body: ['Help users understand what TANDA offers them and why they should care through clear value propositions, referral bonuses, and social incentives.'] },
            { index: '03', title: 'Guide users to value', label: 'Education & clear pathways', body: ['Provide proper product education and guidance to help users navigate onboarding and reach core functionality confidently.'] },
          ],
        },
        {
          /* PLACEHOLDER descriptions: V2 used the same line for all three */
          kind: 'tiles', label: 'Initiatives', items: [
            { index: '01', title: 'Remove barriers to entry', label: 'Initiative', body: ['Placeholder: what this initiative changed and why.'] },
            { index: '02', title: 'Create understanding of the product and its direct value', label: 'Initiative', body: ['Placeholder: what this initiative changed and why.'] },
            { index: '03', title: 'Drive user activation through guidance', label: 'Initiative', body: ['Placeholder: what this initiative changed and why.'] },
          ],
        },
      ],
    },
    {
      /* PLACEHOLDER: V2's Solutions were placeholder cards */
      id: 'solutions', name: 'Solutions', meta: 'Design',
      lede: 'Implementing and iterating on final designs.',
      body: ['Based on our research and insights, we developed a comprehensive solution that addressed the core problems while maintaining flexibility for future growth. Each solution was carefully designed to meet specific user needs and business objectives.'],
      images: [{ caption: 'Final designs' }, { caption: 'Onboarding flow' }],
      blocks: [
        { kind: 'text', label: 'Placeholder', body: ['Placeholder: the shipped designs, screen by screen, tied back to the pillars and insights.'] },
      ],
    },
    {
      /* PLACEHOLDER: V2's Retrospective was placeholder copy */
      id: 'retrospective', name: 'Retrospective', meta: 'Impact',
      lede: 'Evaluating impact and identifying next steps.',
      body: [
        'Looking back on the project, we achieved our primary goals while learning valuable lessons about the development process and user needs.',
        'The retrospective phase helped us identify areas for improvement and best practices to carry forward into future projects.',
      ],
      images: [],
    },
  ],
}
