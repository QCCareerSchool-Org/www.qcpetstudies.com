import type { Metadata } from 'next';
import { headers } from 'next/headers';
import Image from 'next/image';

import GraphImage from './jack-russel-graphic.jpg';
import PosterImage from './poster.jpg';
import { Header } from '../_components/header';
import BarChartIcon from './_icons/bar-chart-alt.svg';
import BookmarkIcon from './_icons/bookmark-heart.svg';
import CertificationIcon from './_icons/certification.svg';
import HomeSmileIcon from './_icons/home-smile.svg';
import LoopIcon from './_icons/loop.svg';
import MessageCheckIcon from './_icons/message-alt-check.svg';
import BrunoImage from './bruno.jpg';
import KimImage from './kim.jpg';
import SusanImage from './susan.jpg';
import { BottomSection } from '../_components/bottomSection';
import { ActiveCampaginForm } from '@/components/activeCampaignForm';
import { TestimonialWallSection } from '@/components/testimonialWallSection';
import { getAdClick } from '@/lib/getAdClick';
import { getParam } from '@/lib/getParam';
import { getServerData } from '@/lib/getServerData';
import type { PageComponent } from '@/serverComponent';

const courses = [ 'dt' ];

const testimonialIds = [ 'TD-0001', 'TD-0002', 'TD-0003' ];

export const metadata: Metadata = {
  title: 'Become a Professional Dog Trainer',
  description: 'Request a free preview of the online dog trainer course.',
  alternates: { canonical: '/get-a-dog-training-course-preview' },
};

const DogTrainingCatalogPage: PageComponent = async props => {
  const { countryCode } = await getServerData(props.searchParams);
  const searchParams = await props.searchParams;
  const { gclid, gbraid, wbraid, msclkid, sessionAttributes } = await getAdClick(props.searchParams);
  const utmSource = getParam(searchParams.utm_source);
  const utmMedium = getParam(searchParams.utm_medium);
  const utmCampaign = getParam(searchParams.utm_campaign);
  const utmContent = getParam(searchParams.utm_content);
  const utmTerm = getParam(searchParams.utm_term);
  const headerList = await headers();
  const referrer = headerList.get('referer');

  return (
    <>
      <Header />
      <section className="bg-light">
        <div className="container">
          <div className="row justify-content-center align-items-center">
            <div className="col-12 col-sm-11 col-md-10 col-lg-10 mb-4 mb-lg-5">
              <h1 className="h2 text-center mb-0">Become a Professional <strong>Dog Trainer</strong></h1>
              <div className="text-center mt-2">
                <div className="badge bg-secondary">Now Available with Optional Externship!</div>
              </div>
            </div>
            <div className="col-12 col-sm-11 col-md-8 col-lg-6 col-xl-5 mb-4 mb-lg-0">
              <div className="card">
                <div className="card-body">
                  <p className="text-center lead">Get Started with a <strong>Free Course Preview</strong></p>
                  <ActiveCampaginForm
                    successLocation={`${process.env.NEXT_PUBLIC_HOST ?? 'https://www.qcpetstudies.com'}/thank-you-dog-training-course-preview`}
                    requiredIds={[ 56n ]}
                    optionalIds={[ 36n ]}
                    gclid={gclid}
                    gbraid={gbraid}
                    wbraid={wbraid}
                    msclkid={msclkid}
                    sessionAttributes={sessionAttributes}
                    utmSource={utmSource}
                    utmMedium={utmMedium}
                    utmCampaign={utmCampaign}
                    utmContent={utmContent}
                    utmTerm={utmTerm}
                    courseCodes={courses}
                    placeholders
                    referrer={referrer}
                    countryCode={countryCode}
                  />
                </div>
              </div>
            </div>
            <div className="col-12 col-sm-11 col-md-10 col-lg-6 col-xl-5">
              <div className="ratio ratio-16x9">
                <video controls preload="metadata" poster={PosterImage.src}>
                  <source src="https://cdn.qccareerschool.com/pet/dog-training-trailer.mp4" type="video/mp4" />
                </video>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className="container">
          <div className="row align-items-center justify-content-center">
            <div className="col-12 col-sm-10 col-md-6">
              <h2 className="mb-3">Step into a Thriving Industry</h2>
              <p>The demand for dog trainers is booming—with the industry projected to grow 15% over the next 10 years.*</p>
              <p>That's well above the average for all careers, making now the perfect time to turn your passion for helping dogs into a rewarding profession!</p>
              <p className="mt-5 small">* US Bureau of Labor Statistics</p>
            </div>
            <div className="col-12 col-sm-10 col-md-6">
              <Image src={GraphImage} className="img-fluid" alt="" />
            </div>
          </div>
        </div>
      </section>

      <section className="bg-light">
        <div className="container text-center">
          <h2 className="mb-4">How QC Pet Studies Sets You Up for Success</h2>
          <div className="row justify-content-center g-4">
            <div className="col-6 col-md-4">
              <div className="mb-3">
                <Image src={BookmarkIcon} alt="" />
              </div>
              <h3 className="h5">Study at Your Own Pace</h3>
              Learn online anytime, from anywhere. Start with a 14-day money-back guarantee.
            </div>
            <div className="col-6 col-md-4">
              <div className="mb-3">
                <Image src={HomeSmileIcon} alt="" />
              </div>
              <h3 className="h5">Train Real Dogs at Home</h3>
              Complete hands-on assignments and receive personalized feedback from expert mentors.
            </div>
            <div className="col-6 col-md-4">
              <div className="mb-3">
                <Image src={MessageCheckIcon} alt="" />
              </div>
              <h3 className="h5">Learn from Industry Experts</h3>
              Master proven, science-backed techniques used by today's top professional dog trainers.
            </div>
            <div className="col-6 col-md-4">
              <div className="mb-3">
                <Image src={CertificationIcon} alt="" />
              </div>
              <h3 className="h5">Earn a Recognized Certification</h3>
              Graduate with your IDTP™ designation and start your career as a professional dog trainer.
            </div>
            <div className="col-6 col-md-4">
              <div className="mb-3">
                <Image src={BarChartIcon} alt="" />
              </div>
              <h3 className="h5">Build Your Business Skills</h3>
              Discover how to market your services, attract clients, and grow a thriving dog training business.
            </div>
            <div className="col-6 col-md-4">
              <div className="mb-3">
                <Image src={LoopIcon} alt="" />
              </div>
              <h3 className="h5">Access Lifetime Support</h3>
              Stay connected with lifetime access, continuous updates, and a virtual student community.
            </div>
          </div>
        </div>
      </section>

      <TestimonialWallSection testimonialIds={testimonialIds} />

      <section className="bg-light">
        <div className="container">
          <h2>Meet Your Educational Team</h2>
          <p className="lead">At QC Pet Studies, you'll train under seasoned professionals.</p>
          <div className="row">
            <div className="col-12 col-md-4">
              <div className="mb-3">
                <Image src={KimImage} className="img-fluid" alt="Kim Cooper" />
              </div>
              <h3>Kim Cooper&mdash;Lead Educator</h3>
              <p>Kim brings over 35 years of experience as a certified dog trainer and industry leader. She designed the course to blend proven reward-based training methods with practical, real-world strategies—ensuring you graduate with the skills today's clients demand.</p>
            </div>
            <div className="col-12 col-md-4">
              <div className="mb-3">
                <Image src={BrunoImage} className="img-fluid" alt="Bruno Baker" />
              </div>
              <h3>Bruno Baker&mdash;Course Mentor</h3>
              <p>Bruno draws from two decades of hands-on experience in dog behavior and obedience. He guides students through practical training techniques using positive reinforcement and provides expert insight every step of the way.</p>
            </div>
            <div className="col-12 col-md-4">
              <div className="mb-3">
                <Image src={SusanImage} className="img-fluid" alt="usan Read" />
              </div>
              <h3>Susan Read&mdash;Course Mentor</h3>
              <p>Susan has helped hundreds of families build stronger bonds with their dogs. She mentors students with personalized feedback, clear instruction, and real-world advice that builds confidence and skill.</p>
            </div>
          </div>
          <p>With this expert team behind you, you'll be fully supported as you launch your career in dog training.</p>
        </div>
      </section>

      <BottomSection className="bg-navy" heading="Start Your Dog Training Career Today!" buttonClass="btn-secondary">
        <p className="text-white">Request a free course preview today to learn more about how you can become a professional dog trainer with QC's online training! The preview includes a course curriculum, tuition information, and your career outlook.</p>
      </BottomSection>
    </>
  );
};

export default DogTrainingCatalogPage;
