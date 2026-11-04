'use client';

import { ArrowDownRight, ArrowUpRight, Languages, Mail } from 'lucide-react';
import { useEffect, useState } from 'react';
import newsData from '../data/news.json';
import publicationData from '../data/publications.json';

type Lang = 'en' | 'zh';

const research = [
  {
    n: '01',
    en: 'Size-resolved East Asian dust INPs',
    zh: '东亚沙尘冰核的粒径分布',
    enBody: 'The first size-resolved measurements of airborne Asian dust INPs, linking particle diameter to INP abundance and ice-active-site density across −35 to −6 °C.',
    zhBody: '首次对东亚沙尘事件中的大气冰核开展分粒径测量，揭示粒径对冰核浓度和表面冰活性位点密度的影响，并建立适用于 −35 至 −6 °C 的参数化。',
    tag: 'Atmospheric Chemistry and Physics · 2021',
    link: 'https://doi.org/10.5194/acp-21-3491-2021',
    image: '/research-01-size-resolved.png',
    imageAlt: 'Figure comparing ice-active site density of size-resolved East Asian dust particles',
  },
  {
    n: '02',
    en: 'Chemical aging during dust transport',
    zh: '沙尘输送过程中的化学老化',
    enBody: 'Two field campaigns traced dust over roughly 1,000 km. Integrated chemical, morphological, and freezing measurements showed that atmospheric modification did not suppress its ice-nucleating activity.',
    zhBody: '通过两次外场观测追踪约 1,000 km 长距离输送的沙尘，结合化学组成、形貌和浸润冻结冰核测量，发现大气化学老化并未显著削弱东亚沙尘的冰核活性。',
    tag: 'Science of the Total Environment · 2023',
    link: 'https://doi.org/10.1016/j.scitotenv.2022.160708',
    image: '/research-02-aged-dust.jpg',
    imageAlt: 'Graphical abstract for the field observation of chemically aged East Asian dust',
  },
  {
    n: '03',
    en: 'Dust, cloud ice, and radiation',
    zh: '沙尘、云冰与辐射效应',
    enBody: 'Glacier samples and multi-source observations connect springtime dust influxes to cloud ice over the Tibetan Plateau—and reveal how declining dust amplified cloud cooling from 2007 to 2019.',
    zhBody: '结合五座冰川积雪样品和多源观测，建立春季沙尘输入与青藏高原云冰形成之间的联系，并揭示 2007–2019 年沙尘减少如何放大云的冷却效应。',
    tag: 'Science Advances · 2024',
    link: 'https://doi.org/10.1126/sciadv.ado0885',
    image: '/research-03-tibetan-plateau.png',
    imageAlt: 'Published schematic of dust ice-nucleating particles altering cloud radiative effects over the Tibetan Plateau',
  },
  {
    n: '04',
    en: 'C-ICE contact freezing',
    zh: 'C-ICE 接触冻结实验系统',
    enBody: 'A controlled, repeatable cold-stage method directs size-characterized aerosols onto a single supercooled droplet, constraining collision rates and impact-initiated contact freezing.',
    zhBody: '构建可控、可重复的冷台实验方法，将粒径可表征的气溶胶定向输送至单个过冷液滴，为碰撞效率和撞击触发接触冻结提供定量约束。',
    tag: 'EGUsphere preprint · 2026',
    link: 'https://doi.org/10.5194/egusphere-2026-3946',
    image: '/research-04-cice.png',
    imageAlt: 'Published schematic of the C-ICE contact-freezing experimental system',
  },
];

const papers = publicationData.selected.map((paper) => ({ ...paper, authors: [...publicationData.all, ...publicationData.underReview].find((record) => paper.link === `https://doi.org/${record.doi}`)?.authors ?? [] }));
const fullPublications = publicationData.all;
const underReview = publicationData.underReview;
const publicationYears = fullPublications.map((paper) => Number(paper.year));
const updatedMonth = new Date(`${publicationData.updatedAt}T12:00:00Z`).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
const news = [...newsData].sort((a, b) => b.date.localeCompare(a.date));

function NewsItem({ item, zh }: { item: typeof news[number]; zh: boolean }) {
  return <details className="news-entry">
    <summary><time dateTime={item.date}>{item.displayDate}</time><span>{zh ? item.zh : item.en}</span><span className="news-expand" aria-hidden="true">+</span></summary>
    <div className="news-detail">
      <p>{zh ? item.detailZh : item.detailEn}</p>
      {item.image && <img src={item.image} alt={zh ? item.imageAltZh : item.imageAltEn} loading="lazy" />}
      {item.link && <a className="text-link" href={item.link} target="_blank" rel="noreferrer">{zh ? '查看相关内容' : 'View related update'} <ArrowUpRight size={16} /></a>}
    </div>
  </details>;
}

export default function Home() {
  const [language, setLanguage] = useState<Lang>('en');
  const [publicationSearch, setPublicationSearch] = useState('');
  const [publicationYear, setPublicationYear] = useState('all');
  const zh = language === 'zh';
  const searchTerms = publicationSearch.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
  const filteredPublications = fullPublications.map((paper, index) => ({ ...paper, number: fullPublications.length - index })).filter((paper) => {
    const searchableText = `${paper.title} ${paper.authors.join(' ')} ${paper.journal}`.toLocaleLowerCase();
    return (publicationYear === 'all' || paper.year === publicationYear) && searchTerms.every((term) => searchableText.includes(term));
  });
  const filterYears = [...new Set(fullPublications.map((paper) => paper.year))].sort((a, b) => Number(b) - Number(a));
  const latestNews = news.slice(0, 6);
  const earlierNews = news.slice(6);

  useEffect(() => {
    document.documentElement.lang = zh ? 'zh-CN' : 'en';
  }, [zh]);

  return (
    <main>
      <header className="site-header">
        <a className="wordmark" href="#home" aria-label="Jingchuan Chen home"><span>JC</span><span className="wordmark-name">Jingchuan Chen <em>（陈景川）</em></span></a>
        <nav aria-label="Primary navigation">
          <a href="#research">{zh ? '研究' : 'Research'}</a>
          <a href="#publications">{zh ? '论文' : 'Publications'}</a>
          <a href="#news">{zh ? '动态' : 'News'}</a>
          <a href="#contact">{zh ? '联系' : 'Contact'}</a>
        </nav>
        <button className="language-toggle" onClick={() => setLanguage(zh ? 'en' : 'zh')} aria-label={zh ? 'Switch to English' : '切换到中文'}>
          <Languages size={16} aria-hidden="true" /> {zh ? 'EN' : '中文'}
        </button>
      </header>

      <section id="home" className="hero">
        <div className="hero-copy">
          <p className="eyebrow">{zh ? '气溶胶 · 冰核 · 气溶胶—云相互作用' : 'Aerosols · ice-nucleating particles · aerosol–cloud interactions'}</p>
          <h1>{zh ? '从大气粒子到' : 'From atmospheric particles'}<span>{zh ? '云冰与气候。' : 'to cloud ice and climate.'}</span></h1>
          <div className="hero-intro">
            <p>{zh ? '研究气溶胶如何作为冰核触发云冰形成，以及这些微观过程如何改变云、降水与地球辐射平衡。' : 'Jingchuan Chen is a Postdoctoral Research Associate at Texas A&M University. His research centers on aerosol–cloud interactions, with a particular focus on how ice-nucleating particles trigger cloud ice formation and shape cloud and climate processes. He integrates laboratory experiments, field observations, aerosol physicochemical characterization, satellite and reanalysis data, and parameterization development to uncover the factors controlling atmospheric ice nucleation and to translate these insights into improved representations of aerosol–cloud interactions.'}</p>
            {!zh && <details className="hero-bio">
              <summary>Read full profile <span>+</span></summary>
              <div className="hero-bio-panel">
                <p>Jingchuan received his Ph.D. in Environmental Sciences from Peking University in 2024. During his Ph.D., he investigated the ice-nucleating activity of East Asian dust through laboratory measurements, field observations, aerosol physicochemical characterization, parameterization development, and large-scale atmospheric analyses. His work clarified how particle size, chemical composition, atmospheric aging, and long-range transport influence the abundance and ice-nucleating properties of dust aerosols. He further integrated field observations with satellite and reanalysis data to investigate how changes in dust abundance influence cloud ice formation and radiative effects over the Tibetan Plateau.</p>
                <p>He is particularly passionate about developing new experimental methods and quantitative approaches for aerosol research and translating fundamental scientific questions into new measurement capabilities. At Texas A&amp;M, he is extending his research to poorly constrained ice-nucleation pathways. He developed the Cold-stage system for Impact-initiated Contact freezing Experiments (C-ICE) to quantitatively investigate collision-triggered ice nucleation. His broader goal is to integrate innovative measurements, laboratory experiments, field and satellite observations, and parameterization development to improve the understanding and representation of aerosol–cloud interactions.</p>
              </div>
            </details>}
          </div>
          <div className="hero-actions">
            <a className="button primary" href="#research">{zh ? '探索研究' : 'Explore research'} <ArrowDownRight size={18} /></a>
          </div>
          <div className="top-links" aria-label="Academic profiles">
            <a href="https://scholar.google.com/citations?user=BCubDWQAAAAJ&hl=en" target="_blank" rel="noreferrer">Google Scholar ↗</a>
            <a href="https://orcid.org/0000-0002-5200-982X" target="_blank" rel="noreferrer">ORCID ↗</a>
            <a href="https://github.com/Jingchuan-Chen" target="_blank" rel="noreferrer">GitHub ↗</a>
            <a href="https://artsci.tamu.edu/atmos-science/contact/profiles/jingchuan-chen.html" target="_blank" rel="noreferrer">Texas A&amp;M ↗</a>
          </div>
        </div>
        <div className="hero-portrait">
          <div className="portrait-frame"><img src="/jingchuan-chen-hd.jpg" alt="Portrait of Jingchuan Chen" /><p className="photo-note">JINGCHUAN CHEN, Ph.D.</p></div>
          <p className="affiliation">{zh ? <><span>博士后研究员</span><span>大气科学系</span><strong>德州农工大学</strong></> : <><span>Postdoctoral Research Associate</span><span>Department of Atmospheric Sciences</span><strong>Texas A&amp;M University</strong></>}</p>
        </div>
      </section>

      <section id="research" className="research-arc">
        <div className="section-heading"><p className="eyebrow">{zh ? '研究历程' : 'Research journey'}</p><h2>{zh ? '沿着冰形成的尺度向前。' : 'A research journey across scales.'}</h2></div>
        <ol className="arc-grid">
          {research.map((item) => <li key={item.n}><span>{item.n}</span><h3>{zh ? item.zh : item.en}</h3><p>{zh ? `${item.zhBody.split('，')[0]}。` : `${item.enBody.split('.')[0]}.`}</p></li>)}
        </ol>
      </section>

      <figure className="overview-figure">
        <img src="/research-overview.png" alt="Scientific overview from atmospheric particles to cloud ice and climate" />
        <figcaption><span>{zh ? '科研总览' : 'Research overview'}</span>{zh ? '从东亚沙尘冰核的粒径与老化，到青藏高原云冰和辐射效应，再到 C-ICE 接触冻结实验。' : 'From the size and aging of East Asian dust INPs, to cloud ice and radiative effects over the Tibetan Plateau, to controlled contact-freezing experiments with C-ICE.'}</figcaption>
      </figure>

      <section className="research-stories" aria-label={zh ? '研究详情' : 'Research details'}>
        {research.map((item) => (
          <article className="story" key={item.n}>
            <div className="story-side">
              <div className="story-index"><span>{item.n}</span><i /></div>
              <img className="story-figure" src={item.image} alt={item.imageAlt} />
            </div>
            <div className="story-copy">
              <p className="story-tag">{item.tag}</p>
              <h2>{zh ? item.zh : item.en}</h2>
              <p>{zh ? item.zhBody : item.enBody}</p>
              <a href={item.link} target="_blank" rel="noreferrer">{zh ? '查看论文' : 'View publication'} <ArrowUpRight size={16} /></a>
            </div>
          </article>
        ))}
      </section>

      <section id="publications" className="publications">
        <div className="section-content">
        <div className="section-heading light"><p className="eyebrow">{zh ? '论文成果' : 'Publications'}</p><div><h2>{zh ? '研究历程，见于论文。' : 'The research journey, in print.'}</h2><p>{zh ? '突出第一作者与当前主导工作；完整作者及论文列表见下方。' : 'Highlighting first-author and current lead work. Full author lists in the complete record below.'}</p></div></div>
        <div className="publication-stats" aria-label={zh ? '论文统计' : 'Publication statistics'}>
          <div><strong>{fullPublications.length}</strong><span>{zh ? '期刊论文' : 'Journal articles'}</span></div>
          <div><strong>{Math.min(...publicationYears)} {zh ? '至' : 'to'} {Math.max(...publicationYears)}</strong><span>{zh ? '发表年份' : 'Publication years'}</span></div>
          <div><strong>{String(underReview.length).padStart(2, '0')}</strong><span>{zh ? '在审稿件' : 'Manuscripts under review'}</span></div>
        </div>
        <h3 className="publication-label">{zh ? '精选论文与主导工作' : 'Selected publications & lead work'}</h3>
        <div className="paper-list">
          {papers.map((paper) => (
            <a className="paper" href={paper.link} target="_blank" rel="noreferrer" key={paper.title}>
              <div><span>{paper.year}</span><small>{paper.type}</small></div>
              <div><h3>{paper.title}</h3><p>{paper.authors.map((author, index) => <span className="selected-author" key={author}>{author === 'Jingchuan Chen' ? <b>{author}</b> : author}{index < paper.authors.length - 1 ? '; ' : ''}</span>)}</p><strong>{paper.journal}</strong></div>
              <ArrowUpRight aria-hidden="true" />
            </a>
          ))}
        </div>
        <details className="all-publications under-review" id="under-review">
          <summary>{zh ? '在审稿件' : 'Manuscripts under review'} <span className="disclosure-meta">{underReview.length} {zh ? '篇稿件' : 'manuscript'} <span className="disclosure-icon" aria-hidden="true">⌄</span></span></summary>
          <p className="publication-note">{zh ? '以下稿件正在审稿，不计入期刊论文总数。' : 'These manuscripts are under review and are not included in the journal article count.'}</p>
          <div className="full-paper-list">{underReview.map((paper) => <a href={`https://doi.org/${paper.doi}`} target="_blank" rel="noreferrer" key={paper.doi}><span>{paper.year}</span><div><b>{paper.title}</b><p className="full-authors">{paper.authors.map((author, index) => <span key={author}>{author === 'Jingchuan Chen' ? <strong>{author}</strong> : author}{index < paper.authors.length - 1 ? '; ' : ''}</span>)}</p><small>{paper.status} · {paper.journal}</small></div><ArrowUpRight size={15} /></a>)}</div>
        </details>
        <div className="publication-actions">
          <details className="all-publications">
            <summary>{zh ? '发表论文完整列表' : 'Complete publication list'} <span className="disclosure-meta">{fullPublications.length} {zh ? '篇论文' : 'articles'} <span className="disclosure-icon" aria-hidden="true">⌄</span></span></summary>
            <div className="publication-toolbar">
              <label htmlFor="publication-search">{zh ? '搜索' : 'Search'}<input id="publication-search" type="search" placeholder={zh ? '题目、作者、期刊…' : 'Title, author, journal…'} value={publicationSearch} onChange={(event) => setPublicationSearch(event.target.value)} /></label>
              <label htmlFor="publication-year">{zh ? '年份' : 'Year'}<select id="publication-year" value={publicationYear} onChange={(event) => setPublicationYear(event.target.value)}><option value="all">{zh ? '全部年份' : 'All years'}</option>{filterYears.map((year) => <option key={year} value={year}>{year}</option>)}</select></label>
              <span className="publication-result-count" role="status" aria-live="polite">{zh ? `${filteredPublications.length} / ${fullPublications.length} 篇论文` : `${filteredPublications.length} of ${fullPublications.length} articles`}</span>
            </div>
            <div className="full-paper-list">
              {filteredPublications.map((paper) => (
                <a href={`https://doi.org/${paper.doi}`} target="_blank" rel="noreferrer" key={paper.doi}>
                  <span className="paper-date"><span className="paper-year">{paper.year}</span><small className="paper-number">[{paper.number}]</small></span><div><b>{paper.title}</b><p className="full-authors">{paper.authors.map((author, index) => <span key={`${paper.doi}-${author}`}>{author === 'Jingchuan Chen' ? <strong>{author}</strong> : author}{index < paper.authors.length - 1 ? '; ' : ''}</span>)}</p><small>{paper.journal} · {paper.year}</small></div><ArrowUpRight size={18} />
                </a>
              ))}
              {filteredPublications.length === 0 && <p className="publication-empty">{zh ? '没有匹配的论文，请调整搜索词或年份。' : 'No matching articles. Try another search term or year.'}</p>}
            </div>
          </details>
          <a className="text-link" href="https://scholar.google.com/citations?hl=en&user=BCubDWQAAAAJ&view_op=list_works&sortby=pubdate" target="_blank" rel="noreferrer">{zh ? '在 Google Scholar 查看全部成果' : 'View all work on Google Scholar'} <ArrowUpRight size={16} /></a>
        </div>
        <p className="publication-note source-note">{zh ? 'Jingchuan Chen 的论文记录：' : 'Jingchuan Chen’s publication record: '}<a href="https://scholar.google.com/citations?user=BCubDWQAAAAJ&hl=en" target="_blank" rel="noreferrer">Google Scholar</a>, <a href="https://orcid.org/0000-0002-5200-982X" target="_blank" rel="noreferrer">ORCID</a>{zh ? ` 及出版商元数据 · ${updatedMonth}。` : `, and publisher metadata · ${updatedMonth}.`}<br />{zh ? '仅统计期刊论文，不包括会议摘要及重复的预印本版本。按期刊发表日期倒序排列。每月通过 ORCID 与出版商元数据更新。' : 'Journal articles only; conference abstracts and duplicate preprint versions are excluded from the count. Ordered by journal publication date, newest first. Updated monthly from ORCID and publisher metadata.'}</p>
        </div>
      </section>

      <section id="news" className="news">
        <div className="section-content">
        <div className="section-heading"><p className="eyebrow">{zh ? '新闻 · 学术服务 · 动态' : 'NEWS & ACADEMIC SERVICE & updates'}</p><h2>{zh ? '近期进展。' : 'Recent milestones.'}</h2></div>
        <div className="news-list">
          {latestNews.map((item) => (
            <NewsItem item={item} zh={zh} key={item.date + item.en} />
          ))}
          {earlierNews.length > 0 && <details className="earlier-news">
            <summary>{zh ? `查看更早动态（${earlierNews.length}）` : `View earlier news (${earlierNews.length})`} <span>+</span></summary>
            <div>
              {earlierNews.map((item) => (
                <NewsItem item={item} zh={zh} key={item.date + item.en} />
              ))}
            </div>
          </details>}
        </div>
        </div>
      </section>

      <section id="contact" className="contact">
        <p className="eyebrow">{zh ? '联系与合作' : 'Contact & collaboration'}</p>
        <h2>{zh ? '一起探索大气粒子如何塑造云。' : 'Let’s explore how atmospheric particles shape clouds.'}</h2>
        <a className="email" href="mailto:jingchuanchen@tamu.edu"><Mail size={22} /> jingchuanchen@tamu.edu</a>
        <div className="contact-grid">
          <p>{zh ? <>德州农工大学大气科学系<br />美国德克萨斯州 College Station</> : <>Department of Atmospheric Sciences<br />Texas A&amp;M University · College Station, Texas</>}</p>
          <div className="social-links">
            <a href="https://scholar.google.com/citations?user=BCubDWQAAAAJ&hl=en" target="_blank" rel="noreferrer">Google Scholar ↗</a>
            <a href="https://orcid.org/0000-0002-5200-982X" target="_blank" rel="noreferrer">ORCID ↗</a>
            <a href="https://github.com/Jingchuan-Chen" target="_blank" rel="noreferrer">GitHub ↗</a>
            <a href="https://artsci.tamu.edu/atmos-science/contact/profiles/jingchuan-chen.html" target="_blank" rel="noreferrer">Texas A&M ↗</a>
          </div>
        </div>
      </section>

      <footer><span>© {new Date().getFullYear()} Jingchuan Chen</span><span>{zh ? '气溶胶 · 冰核 · 云' : 'Aerosols · Ice nucleation · Clouds'}</span></footer>
    </main>
  );
}
