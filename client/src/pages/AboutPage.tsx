import { Link } from 'react-router-dom';
import { ArrowRight, Eye, Compass, Scale, Users, HeartHandshake, ShieldCheck } from 'lucide-react';
import { PageHero } from '../components/PageHero';
import { useLanguage } from '../context/LanguageContext';

const ABOUT_MR = {
  established: '८ जानेवारी १९९७ रोजी स्थापना | संस्थापक: कै.उल्हास योगेंद्र म्हात्रे साहेब',
  quote: 'परमपूज्य डॉ. बाबासाहेब आंबेडकरांच्या संविधानानुसार कामगारांनी कामगारांसाठी चालविलेली फक्त एकमेव संघटना.',
  paragraphs: [
    'भारतीय कामगार युनियनची स्थापना ८ जानेवारी १९९७ रोजी दिवंगत श्री उल्हास म्हात्रे यांनी भारतरत्न डॉ. बाबासाहेब आंबेडकरांच्या संविधानात्मक तत्त्वांनी मार्गदर्शन केलेल्या कामगारांसाठी आणि कामगारांनी चालवलेल्या संघटनेची भव्य कल्पना घेऊन केली.',
    'स्वातंत्र्य, समता, बंधुता आणि न्याय या मूलभूत मूल्यांवर आधारलेली भारतीय कामगार युनियन कामगारवर्गाचे अधिकार, सन्मान आणि हित सुरक्षित करण्यासाठी वचनबद्ध आहे.',
    'संस्थापकांना दृढ विश्वास होता की कामगारांनी स्वतःचे प्रतिनिधित्व करण्याची, अन्यायाविरुद्ध आवाज उठवण्याची आणि सामूहिक पातळीवर स्वतःच्या कल्याणासाठी कार्य करण्याची ताकद असावी. त्यांची दूरदृष्टी फक्त व्यापार संघ स्थापन करण्यापुरती मर्यादित नव्हती, तर प्रत्येक कामगाराने सन्मान, धैर्य आणि स्वाभिमानाने उभे राहावे अशी एक आंदोलन घडवण्याची होती.',
    'अवघ्या तीन दशकांपासून भारतीय कामगार युनियन आपल्या संस्थापक तत्त्वांवर ठाम राहिला आहे आणि कामगारांच्या अधिकारांसाठी, न्याय्य रोजगार पद्धतींसाठी, सामाजिक सुरक्षितता आणि न्यायासाठी पाठपुरावा करत आहे.',
    'आज, भारतीय कामगार युनियनच्या अध्यक्षा वृशाली म्हात्रे यांच्या नेतृत्वाखाली संघटना दिवंगत श्री उल्हास म्हात्रे यांचा अमूल्य वारसा पुढे नेत असून, ज्या संविधानात्मक मूल्यांवर संस्थेची स्थापना झाली, त्या मूल्यांसाठी समर्पित आहे.',
  ],
};

const ABOUT_EN = {
  established: 'Established on 8th January 1997 | Founded by Late.Ulhas Yogendra Mhatre',
  quote: '“परमपूज्य डॉ. बाबासाहेब आंबेडकरांच्या संविधानानुसार कामगारांनी कामगारांसाठी चालविलेली फक्त एकमेव संघटना.”',
  paragraphs: [
    'Bhartiya Kamgar Union was established on 8th January 1997 by Late.Ulhas Yogendra Mhatre with a profound vision of building an organisation run by the workers, for the workers, guided by the constitutional principles of Bharat Ratna Dr. Babasaheb Ambedkar.',
    'Rooted in the fundamental values of Liberty, Equality, Fraternity and Justice, Bhartiya Kamgar Union is committed to protecting the rights, dignity and interests of the working class.',
    'Our founder firmly believed that workers should have the power to represent themselves, raise their voices against injustice and collectively work towards their own welfare. His vision was not merely to establish a trade union, but to build a movement where every worker could stand with dignity, courage and self-respect.',
    'For nearly three decades, Bhartiya Kamgar Union has remained committed to its founding principles, advocating for workers’ rights, fair employment practices, social security and justice.',
    'Today, under the leadership of Vrushali Mhatre, President of Bhartiya Kamgar Union, the organisation continues to carry forward the invaluable legacy of Late.Ulhas Yogendra Mhatre, remaining dedicated to the constitutional values and principles upon which it was founded.',
  ],
};

export function AboutPage() {
  const { language } = useLanguage();
  const mr = language === 'mr';
  const content = mr ? ABOUT_MR : ABOUT_EN;

  const values = mr
    ? [
        { icon: Scale, title: 'न्याय', text: 'शोषण आणि कामगारावरील अन्यायकारक पद्धतींच्या विरोधात उभे राहणे.' },
        { icon: ShieldCheck, title: 'स्वातंत्र्य', text: 'कामगारांना त्यांचे अधिकार वापरण्यास आणि आपली समस्या मांडण्यास सक्षम करणे.' },
        { icon: Users, title: 'समता', text: 'प्रत्येक कामगाराला न्याय्य आणि आदरयुक्त वागणूक सुनिश्चित करणे.' },
        { icon: HeartHandshake, title: 'बंधुता', text: 'कामगारांमध्ये ऐक्य, एकजूट आणि परस्पर आदर मजबूत करणे.' },
        { icon: Compass, title: 'संवैधानिक निष्ठा', text: 'भारतीय संविधानाची तत्त्वे आणि मूल्ये जपत राहणे.' },
      ]
    : [
        { icon: Scale, title: 'Justice', text: 'Standing against exploitation and unfair labour practices.' },
        { icon: ShieldCheck, title: 'Liberty', text: 'Empowering workers to exercise their rights and express their concerns.' },
        { icon: Users, title: 'Equality', text: 'Ensuring fair and respectful treatment for every worker.' },
        { icon: HeartHandshake, title: 'Fraternity', text: 'Strengthening unity, solidarity and mutual respect among workers.' },
        { icon: Compass, title: 'Constitutional Integrity', text: 'Upholding the principles of the Constitution of India.' },
      ];

  return (
    <div>
      <PageHero
        eyebrow={mr ? 'आपण कोण आहोत' : 'Who We Are'}
        title={mr ? 'भारतीय कामगार युनियनबद्दल' : 'About Bhartiya Kamgar Union'}
        subtitle={content.established}
        breadcrumb={mr ? 'आमच्याबद्दल' : 'About Us'}
      />

      <section className="py-16 sm:py-20 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <blockquote className="mb-10 rounded-2xl border-l-4 border-saffron-500 bg-saffron-50 px-6 py-5 text-lg sm:text-xl font-semibold leading-relaxed text-navy-900">
            {content.quote}
          </blockquote>

          <div className="space-y-5 text-slate-600 text-base sm:text-lg leading-relaxed">
            {content.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-20 bg-slate-100 border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-2 gap-8">
          <div className="rounded-2xl bg-navy-900 text-white p-9 shadow-lg">
            <Compass className="w-7 h-7 text-saffron-400 mb-6" />
            <h2 className="text-2xl font-bold mb-4">{mr ? 'आमचे ध्येय' : 'Our Mission'}</h2>
            <p className="text-slate-300 leading-relaxed">
              {mr
                ? 'कामगारांना सक्षम करणे, त्यांचे संवैधानिक आणि वैधानिक अधिकार संरक्षित करणे, आणि ऐक्य, सामूहिक प्रतिनिधित्व, कायदेशीर जागृती आणि कायदेशीर कृतीद्वारे न्याय सुनिश्चित करणे.'
                : 'To empower workers, safeguard their constitutional and statutory rights, and ensure justice through unity, collective representation, legal awareness and lawful action.'}
            </p>
          </div>
          <div className="rounded-2xl bg-white border border-slate-200 p-9 shadow-sm">
            <Eye className="w-7 h-7 text-saffron-500 mb-6" />
            <h2 className="text-2xl font-bold text-navy-900 mb-4">{mr ? 'आमची दृष्टि' : 'Our Vision'}</h2>
            <p className="text-slate-600 leading-relaxed">
              {mr
                ? 'असा समाज निर्माण करणे जेथे कोणत्याही कामगाराचा शोषण, भेदभाव किंवा अन्याय होणार नाही आणि प्रत्येक व्यक्तीला समानता, सन्मान, न्याय्य पारिश्रमिक आणि रोजगाराची सुरक्षितता मिळेल.'
                : 'To create a society where no worker is subjected to exploitation, discrimination or injustice, and where every individual enjoys equality, dignity, fair remuneration and employment security.'}
            </p>
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-center text-3xl font-extrabold text-navy-900 mb-10">
            {mr ? 'आमची मूलभूत मूल्ये' : 'Our Core Values'}
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-5">
            {values.map((value) => (
              <article key={value.title} className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
                <value.icon className="w-6 h-6 text-saffron-600 mb-4" />
                <h3 className="font-bold text-navy-900 mb-2">{value.title}</h3>
                <p className="text-sm leading-relaxed text-slate-600">{value.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 bg-navy-900 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-extrabold">{mr ? 'संस्थापकांचा वारसा' : 'Our Founder’s Legacy'}</h2>
          <p className="mt-5 text-slate-300 leading-relaxed">
            {mr
              ? 'कै.उल्हास योगेंद्र म्हात्रे साहेब यांची दूरदृष्टी भारतीय कामगार युनियनचा आत्मा आहे. कामगारांनी चालवली जाणारी, कामगारांसाठी असलेली संघटना ही त्यांची तत्त्वे आजही आमचे मार्गदर्शक आहेत.'
              : 'Late.Ulhas Yogendra Mhatre’s vision continues to be the soul of Bhartiya Kamgar Union. His philosophy of an organisation run by workers, for workers, remains our guiding principle.'}
          </p>
          <p className="mt-4 text-saffron-400 font-bold">
            {mr
              ? 'शिका, संघटित व्हा, संघर्ष करा.'
              : 'Educate. Agitate. Organise.'}
          </p>
          <Link to="/membership" className="mt-8 inline-flex items-center gap-2 rounded-xl bg-saffron-500 px-6 py-3 font-semibold text-white">
            {mr ? 'सदस्य बना' : 'Become a Member'} <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
