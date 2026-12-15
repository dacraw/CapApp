# News from Polygon (rebranded as Massive).
# Docs: https://massive.com/docs/rest/stocks/news
module PolygonNews
  URL = "https://api.polygon.io/v2/reference/news".freeze

  # Latest articles about one stock, or the whole market when symbol is nil, in
  # the NewsAPI-style shape the frontend renders. Returns nil on failure, and
  # raises ExternalApi::RateLimited when we're over the plan's calls per minute.
  def self.articles(symbol: nil, limit: 5)
    params = { ticker: symbol, limit: limit, apiKey: ENV["POLYGON_KEY"] }.compact
    body = ExternalApi.get_json("#{URL}?#{URI.encode_www_form(params)}", raise_if_rate_limited: true)
    body&.dig("results")&.map { |item| to_article(item) }
  end

  def self.to_article(item)
    {
      "source" => { "name" => item.dig("publisher", "name") },
      "title" => item["title"],
      "description" => item["description"],
      "url" => item["article_url"],
      "urlToImage" => item["image_url"],
      "publishedAt" => item["published_utc"]
    }
  end
end
