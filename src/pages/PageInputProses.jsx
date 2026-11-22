import InputSection from '../components/input/InputSection.jsx';
import ProcessSection from '../components/process/ProcessSection.jsx';

export default function PageInputProses() {
  return (
    <>
      <section className='card'>
        <InputSection />
      </section>
      <section className='card'>
        <ProcessSection />
      </section>
    </>
  );
}