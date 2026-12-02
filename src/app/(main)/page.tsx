import type { Metadata } from 'next';
import Image from 'next/image';
import type { FC, PropsWithChildren } from 'react';
import type { ItemList, WithContext } from 'schema-dts';

import HowItWorks from './how-it-works.png';
import MaltipuBegging from './maltipu-begging.jpg';
import MaltipuJumping from './maltipu-jumping.jpg';
import styles from './page.module.scss';
import { qcPetStudiesEducationalOrganization } from '../../qcPetStudiesEducationalOrganization';
import { BackgroundImage } from '@/components/backgroundImage';
import IDBSCertificationGold from '@/components/certifications/IDBS-certification-gold.svg';
import IDCPCertificationGold from '@/components/certifications/IDCP-certification-gold.svg';
import IDGPCertificationGold from '@/components/certifications/IDGP-certification-gold.svg';
import IDTPCertificationGold from '@/components/certifications/IDTP-certification-gold.svg';
import { GAViewItemList } from '@/components/gaViewItemList';
import { RibbonInCircle } from '@/components/ribbonInCircle';
import { SelectItemLink } from '@/components/selectItemLink';
import { TestimonialKaylaTorraville } from '@/components/testimonials/kaylaTorraville';
import { TestimonialLucaCoppola } from '@/components/testimonials/lucaCoppola';
import { TestimonialMelodyMason } from '@/components/testimonials/melodyMason';
import { VirtualCommunitySection } from '@/components/virtualCommunitySection';
import { WhyChooseQCSection } from '@/components/whyChooseQCSection';
import type { CourseCode } from '@/domain/courseCode';
import { activeCourseCodes, getCourseCertification, getCourseDescription, getCourseName, getCourseUrl } from '@/domain/courseCode';
import { externship } from '@/lib/externship';
import { getServerData } from '@/lib/getServerData';
import type { GAItemList, GAListItem } from '@/lib/gtag';
import type { PageComponent } from '@/serverComponent';

const iconSize = 145;

const itemList: GAItemList = { item_list_id: 'home_courses', item_list_name: 'Home Courses' }; // eslint-disable-line camelcase

const getListItem = (courseCode: CourseCode): GAListItem => ({
  item_id: courseCode, // eslint-disable-line camelcase
  item_name: getCourseName(courseCode), // eslint-disable-line camelcase
  index: activeCourseCodes.indexOf(courseCode),
});

export const metadata: Metadata = {
  title: 'Become a Pet Care Professional',
  description: 'Start a successful career in the pet care industry! Become a certified dog groomer or certified dog trainer with QC\'s internationally recognized online courses!',
  alternates: { canonical: '/' },
};

const HomePage: PageComponent = async props => {
  const { countryCode, provinceCode } = await getServerData(props.searchParams);

  const coursesJsonLD: WithContext<ItemList> = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    'itemListElement': activeCourseCodes.map((c, i) => {
      const certification = getCourseCertification(c);
      return {
        '@type': 'ListItem',
        'position': i + 1,
        'item': {
          '@type': 'Course',
          'url': getCourseUrl(c),
          'name': getCourseName(c),
          'description': getCourseDescription(c),
          'educationalCredentialAwarded': certification
            ? {
              '@type': 'EducationalOccupationalCredential',
              'name': certification,
            }
            : undefined,
          'provider': { '@id': '#school' },
        },
      };
    }),
  };

  return (
    <>
      <div>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(qcPetStudiesEducationalOrganization) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(coursesJsonLD) }} />
        <GAViewItemList itemList={itemList} courseCodes={activeCourseCodes} />
        <section className="bg-light">
          <BackgroundImage src={MaltipuJumping} objectPosition="100% 30%" mobile={{ src: MaltipuBegging, breakpoint: 'lg', objectPosition: '50% 100%' }} />
          <div className={`container ${styles.hero}`}>
            <div className="row">
              <div className="col-12 col-lg-6">
                <h1 className="mb-4 mb-lg-5" style={{ textTransform: 'none' }}>Start a Successful Career in the Pet Care Industry</h1>
                <div className="d-flex align-items-center">
                  <div className="flex-shrink-0 me-3"><RibbonInCircle /></div>
                  <span><strong>Get one-on-one training from industry experts</strong> and graduate with a professional certification.</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section>
          <div className="container text-center">
            <h2 className="mb-3">Course <strong>Certifications</strong></h2>
            <p className="lead mb-5">Enroll today and start training for your new career right away!</p>
            <div className="row align-items-stretch justify-content-center g-4">

              <div className="col-12 col-lg-6 col-xxl-5 d-flex align-items-stretch">
                <CertificationCard>
                  <div>
                    <div className="mb-3">
                      <Image src={IDGPCertificationGold} height={iconSize} width={iconSize} alt="IDGP Certification" style={{ maxWidth: '100%', height: 'auto' }} />
                    </div>
                    <h3>Professional Dog Grooming | <em className="gold">IDGP&trade;</em></h3>
                    <p>Master every level of dog grooming from bathing, brushing and pet cuts to advanced breed styling. In this course, you'll learn all about dog anatomy and behavior, how to use grooming tools safely and effectively, and how to expertly groom any breed. You'll get plenty of hands-on training with personalized guidance from your grooming mentor. Plus, learn to run a successful grooming business.</p>
                    {externship(countryCode, provinceCode) && <p>NEW: You can choose the <strong>Online-Only Track</strong> for hands-on training from home, or select the <strong>Externship Track</strong> to add real-world experience in a professional grooming salon.</p>}
                  </div>
                  <SelectItemLink href="/certification-courses/dog-grooming" itemList={itemList} item={getListItem('dg')}><button className="btn btn-navy">Course Overview</button></SelectItemLink>
                </CertificationCard>
              </div>

              <div className="col-12 col-lg-6 col-xxl-5 d-flex align-items-stretch">
                <CertificationCard>
                  <div>
                    <div className="mb-3">
                      <Image src={IDTPCertificationGold} height={iconSize} width={iconSize} alt="IDTP Certification" style={{ maxWidth: '100%', height: 'auto' }} />
                    </div>
                    <h3>Dog Training | <em className="gold">IDTP&trade;</em></h3>
                    <p>Dog trainers are in record-breaking demand! Now is the perfect time to launch a lucrative career in professional dog training. This course delivers evidence-based techniques rooted in science and industry best practices. You'll master canine communication, learn to resolve complex behavior issues, and master obedience training for any breed. Secure your future and learn from the industry's top professionals today!</p>
                    <p><span className="badge bg-secondary">NEW</span> You can choose the Online-Only Track for hands-on training from home, or select the Externship Track to add real-world experience in a professional training environment.</p>
                  </div>
                  <SelectItemLink href="/certification-courses/dog-training" itemList={itemList} item={getListItem('dt')}><button className="btn btn-navy">Course Overview</button></SelectItemLink>
                </CertificationCard>
              </div>

              <div className="col-12 col-lg-6 col-xxl-5 d-flex align-items-stretch">
                <CertificationCard>
                  <div>
                    <div className="mb-3">
                      <Image src={IDCPCertificationGold} height={iconSize} width={iconSize} alt="IDCP Certification" style={{ maxWidth: '100%', height: 'auto' }} />
                    </div>
                    <h3>Dog Daycare | <em className="gold">IDCP&trade;</em></h3>
                    <p>Dog walkers and daycare facilities are booked solid! Demand is high which means it&apos;s an incredible time to launch a rewarding and lucrative career as a dog care professional. This course will teach you everything from basic dog behavior and communication to business and marketing tips that will help you grow your clientele. You&apos;ll gain a thorough understanding of proper handling, hygiene, and safety techniques to become a trusted expert in your field. Don&apos;t miss out on your chance to launch a lucrative new career!</p>
                  </div>
                  <SelectItemLink href="/certification-courses/dog-daycare" itemList={itemList} item={getListItem('dd')}><button className="btn btn-navy">Course Overview</button></SelectItemLink>
                </CertificationCard>
              </div>

              <div className="col-12 col-lg-6 col-xxl-5 d-flex align-items-stretch">
                <CertificationCard>
                  <div>
                    <div className="mb-3">
                      <Image src={IDBSCertificationGold} height={iconSize} width={iconSize} alt="IDBS Certification" style={{ maxWidth: '100%', height: 'auto' }} />
                    </div>
                    <h3>Dog Behavior | <em className="gold">IDBS&trade;</em></h3>
                    <p>Once you have successfully completed QC's Dog Training course you can advance your education with the Dog Behavior course. You'll build on your excellent foundation in dog training and learn how to deal with advanced concerns like anxiety, phobias, reactivity, and even aggression. Learn specialized behavior modification skills so you'll be ready to help any dog that comes your way.</p>
                  </div>
                  <SelectItemLink href="/certification-courses/dog-behavior" itemList={itemList} item={getListItem('dc')}><button className="btn btn-navy">Course Overview</button></SelectItemLink>
                </CertificationCard>
              </div>

            </div>
          </div>
        </section>

        <section className="bg-light">
          <div className="container">
            <div className="row">
              <div className="col-12 col-lg-10 offset-lg-1 mb-md-4 text-center">
                <h2>How Online <strong>Learning Works</strong></h2>
              </div>
              <div className="col-12 col-md-6 mb-4 mb-md-0">
                <Image src={HowItWorks} alt="" sizes="100vw" style={{ width: '100%', height: 'auto' }} />
              </div>
              <div className="col-12 col-md-6">
                <h3>Enroll Online &amp; Access Your Course Materials</h3>
                <ul>
                  <li>Enroll online at any time</li>
                  <li>Receive your student center login</li>
                  <li>Get started with your course</li>
                </ul>
                <h3>Study &amp; Complete Assignments</h3>
                <ul>
                  <li>Read course texts and watch instructional videos</li>
                  <li>Complete theoretical and practical assignments</li>
                  <li>Get personalized feedback from your tutor</li>
                </ul>
                <h3>Graduate &amp; Receive your Certification</h3>
                <ul>
                  <li>Receive your Certificate of Completion in the mail</li>
                  <li>Get lifetime access to course materials and updated content</li>
                  <li>Enjoy a 50% discount on all additional courses you take with QC</li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        <WhyChooseQCSection />

        <section className="bg-light">
          <div className="container text-center">
            <h2 className="text-center mb-4">QC Success Stories</h2>
            <div className="row justify-content-center">
              <div className="col-12 col-md-9 col-lg-6 col-xl-4 mb-4 mb-xl-0">
                <TestimonialKaylaTorraville />
              </div>
              <div className="col-12 col-md-9 col-lg-6 col-xl-4 mb-4 mb-xl-0">
                <TestimonialLucaCoppola />
              </div>
              <div className="col-12 col-md-9 col-lg-6 col-xl-4">
                <TestimonialMelodyMason />
              </div>
            </div>
          </div>
        </section>
        <VirtualCommunitySection />
      </div>
    </>
  );
};

const CertificationCard: FC<PropsWithChildren> = ({ children }) => {
  return (
    <div className="card">
      <div className="card-body d-flex flex-column align-items-center justify-content-between">
        {children}
      </div>
    </div>
  );
};

export default HomePage;
