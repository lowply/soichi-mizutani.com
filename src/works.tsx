import { TwoColumnsContainer } from './containers'

import { Data, photoPath } from './data'
import { Photo } from './photo'

interface WorksProps {
  categoryName: string
  workName: string
}

export const Works = ({ categoryName, workName }: WorksProps) => {
  const category = Data[categoryName]
  const work = category.works[workName]
  const photos = work.photos

  return (
    <div id="works">
      <TwoColumnsContainer>
        <section>
          <h2>
            {category.title}
            <span></span>
          </h2>
          <article>
            <nav>
              <ul>
                {Object.keys(category.works).map((key) => (
                  <li>
                    <a
                      href={`/works/${categoryName}/${key}/`}
                      data-title={category.works[key].title_en}
                    >
                      <Photo src={photoPath(categoryName, key, 1)} alt={category.works[key].title_en} />
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
            <section>
              <h3>
                <div class="j">{work.title_ja}</div>
                <div class="e">{work.title_en}</div>
              </h3>
              <div>{work.body}</div>
              <div>
                <ul>
                  {[...Array(photos)].map((_, i) => (
                    <li>
                      <Photo
                        src={photoPath(categoryName, workName, i + 1)}
                        alt={`${work.title_en}, photo ${i + 1} of ${photos}`}
                        lazy={i > 0}
                      />
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          </article>
        </section>
      </TwoColumnsContainer>
    </div>
  )
}

