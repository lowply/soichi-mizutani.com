import { SingleColumnContainer } from './containers'
import { headerImage, photoPath, workPath } from './data'
import { Photo } from './photo'

export const Top = () => {
  const works = [
    { title: 'iGUANEYE', category: 'interior-shop', work: 'iguaneye' },
    { title: 'Waseda no Mori Skin Clinic', category: 'interior-medical', work: 'waseda' },
    { title: 'E.Dental&Ortho', category: 'interior-medical', work: 'e' },
    { title: 'Al-che-cciano con cert', category: 'interior-restaurant', work: 'al-che-cciano-con-cert' },
    { title: 'Senshu Jakarta', category: 'interior-restaurant', work: 'senshu' },
    { title: 'Murakami House', category: 'architecture-house', work: 'murakami-ex' },
    { title: 'Hasegawa Dental Office Fujinomiya', category: 'interior-medical', work: 'hasegawa' },
    { title: 'Ito Dental Clinic Odawara', category: 'interior-medical', work: 'ito' },
    { title: 'Showroom EYES', category: 'interior-gallery', work: 'eyes' },
  ]

  return (
    <div id="top">
      <SingleColumnContainer>
        <section>
          <div><Photo src={headerImage} alt="iGUANEYE Aoyama" /></div>
          <ul>
            {works.map(work => {
              return (
                <li key={`${work.category}/${work.work}`}>
                  <a href={workPath(work.category, work.work)}>
                    <Photo src={photoPath(work.category, work.work, 1)} alt={work.title} />
                  </a>
                </li>
              )
            })}
          </ul>
        </section>
        {/* <ul>
          <li><a href="https://goo.gl/maps/MTqyYU2fsq62">MIDORI.so SHIBUYA, Sakuragaoka Front Building II 3F, 16-13, Sakuragaoka, Shibuya-ku, Tokyo</a></li>
          <li>090-3435-3679</li>
          <li><a href="mailto:soichi@soichi-mizutani.com" title="Soichi Mizutani">soichi@soichi-mizutani.com</a></li>
        </ul> */}
      </SingleColumnContainer>
    </div >
  )
}
