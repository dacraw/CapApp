require "net/http"

# Minimal client for Alpaca's historical stock bars endpoint.
# Docs: https://docs.alpaca.markets/reference/stockbars
#
# Unlike ExternalApi (used during web requests), this raises on failure so the
# scheduled job fails loudly instead of silently saving nothing.
class AlpacaClient
  class Error < StandardError; end

  BASE_URL = "https://data.alpaca.markets/v2/stocks/bars".freeze
  NEWS_URL = "https://data.alpaca.markets/v1beta1/news".freeze
  MARKET_TIME_ZONE = "Eastern Time (US & Canada)".freeze
  # The free plan can't query the most recent 15 minutes of SIP data.
  RECENT_DATA_DELAY = 16.minutes
  TIMEOUT_SECONDS = 30

  def initialize(key_id: ENV["ALPACA_API_KEY_ID"], secret_key: ENV["ALPACA_API_SECRET_KEY"], feed: ENV.fetch("ALPACA_FEED", "sip"))
    raise Error, "ALPACA_API_KEY_ID and ALPACA_API_SECRET_KEY must be set" if key_id.blank? || secret_key.blank?

    @key_id = key_id
    @secret_key = secret_key
    @feed = feed
  end

  # Latest news for the given symbols (all symbols when nil), in the NewsAPI-style
  # shape the frontend renders. Returns nil on failure instead of raising, since
  # this runs during web requests and callers fall back to cached news.
  # Docs: https://docs.alpaca.markets/reference/news-3
  def self.news_articles(symbols: nil, limit: 5)
    params = { symbols: symbols&.join(","), limit: limit }.compact
    headers = { "APCA-API-KEY-ID" => ENV["ALPACA_API_KEY_ID"].to_s, "APCA-API-SECRET-KEY" => ENV["ALPACA_API_SECRET_KEY"].to_s }
    body = ExternalApi.get_json("#{NEWS_URL}?#{URI.encode_www_form(params)}", headers: headers)
    body&.dig("news")&.map { |item| to_article(item) }
  end

  def self.to_article(item)
    images = item["images"] || []
    image = images.find { |i| i["size"] == "large" } || images.first
    {
      "source" => { "name" => item["source"] },
      "title" => item["headline"],
      "description" => item["summary"],
      "url" => item["url"],
      "urlToImage" => image&.dig("url"),
      "publishedAt" => item["created_at"]
    }
  end

  # Returns { "AAPL" => [{ date: Date, open: Float, close: Float }, ...], ... }
  # for every trading day from start_date up to now. Symbols without data are omitted.
  def daily_bars(symbols, start_date:)
    bars = Hash.new { |hash, symbol| hash[symbol] = [] }
    page_token = nil

    loop do
      params = {
        symbols: symbols.join(","),
        timeframe: "1Day",
        start: start_date.to_date.iso8601,
        end: (Time.now.utc - RECENT_DATA_DELAY).iso8601,
        adjustment: "split",
        feed: @feed,
        limit: 10_000,
        page_token: page_token
      }.compact

      body = get(params)

      (body["bars"] || {}).each do |symbol, symbol_bars|
        symbol_bars.each do |bar|
          bars[symbol] << {
            # daily bar timestamps are midnight Eastern, expressed in UTC
            date: Time.parse(bar["t"]).in_time_zone(MARKET_TIME_ZONE).to_date,
            open: bar["o"].to_f,
            close: bar["c"].to_f
          }
        end
      end

      page_token = body["next_page_token"]
      break if page_token.blank?
    end

    bars.to_h
  end

  private

  def get(params)
    uri = URI.parse(BASE_URL)
    uri.query = URI.encode_www_form(params)

    request = Net::HTTP::Get.new(uri)
    request["APCA-API-KEY-ID"] = @key_id
    request["APCA-API-SECRET-KEY"] = @secret_key
    request["Accept"] = "application/json"

    response = Net::HTTP.start(uri.host, uri.port, use_ssl: true,
                               open_timeout: TIMEOUT_SECONDS, read_timeout: TIMEOUT_SECONDS) do |http|
      http.request(request)
    end

    unless response.is_a?(Net::HTTPSuccess)
      raise Error, "Alpaca responded #{response.code}: #{response.body.to_s.truncate(500)}"
    end

    JSON.parse(response.body)
  end
end
