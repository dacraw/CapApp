business_news = TopHeadlineNews.fetch_data

json.rateLimited business_news.rate_limited
json.articles business_news.data do |business_news_item|
    json.source business_news_item['source']
    json.description business_news_item['description']
    json.title business_news_item['title']
    json.url business_news_item['url']
    json.urlToImage business_news_item['urlToImage']
end
