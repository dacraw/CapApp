import React from 'react'
import NewsItemComponent from './news_item_component'
import NewsLimitNotice from '../other/NewsLimitNotice'

export default ({ news, rateLimited }) => {
    
    if (!news) return null
    return (
        <section className="news">
            <h1>News</h1>
            {rateLimited && <NewsLimitNotice hasArticles={news.length > 0} />}
            {!rateLimited && !news.length && <p>No news is available right now.</p>}
            <ul>
                {news.map((article, idx) => <NewsItemComponent article={article} key={idx} />)}
            </ul>
        </section>
    )
};