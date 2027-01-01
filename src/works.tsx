import { TwoColumnsContainer } from './containers'

import { photoPath, workPath, type Category, type Work } from './data'
import { Photo } from './photo'

interface WorksProps {
  categoryName: string
  category: Category
  workName: string
  work: Work
}

export const Works = ({ categoryName, category, workName, work }: WorksProps) => {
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
            <nav aria-label={`${category.title} works`}>
              <ul>
                {Object.entries(category.works).map(([key, item]) => (
                  <li>
                    <a
                      href={workPath(categoryName, key)}
                      data-title={item.title_en}
                      aria-current={key === workName ? 'page' : undefined}
                    >
                      <Photo src={photoPath(categoryName, key, 1)} alt={item.title_en} />
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
            <section>
              <h3>
                <span class="j" lang="ja">{work.title_ja}</span>
                <span class="e">{work.title_en}</span>
              </h3>
              <div>{work.body}</div>
              <div>
                <ul>
                  {Array.from({ length: photos }, (_, i) => (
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
