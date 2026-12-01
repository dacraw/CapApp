require "net/http"

# Fetches and parses JSON from third-party APIs (Alpaca news, Polygon).
# Returns nil instead of raising on network failures, non-2xx responses, or bad JSON,
# so callers can fall back to cached data rather than 500ing.
module ExternalApi
  TIMEOUT_SECONDS = 10

  def self.get_json(url, headers: {})
    uri = URI.parse(url)
    response = Net::HTTP.start(uri.host, uri.port, use_ssl: uri.scheme == "https",
                               open_timeout: TIMEOUT_SECONDS, read_timeout: TIMEOUT_SECONDS) do |http|
      request = Net::HTTP::Get.new(uri)
      headers.each { |name, value| request[name] = value }
      http.request(request)
    end

    unless response.is_a?(Net::HTTPSuccess)
      Rails.logger.warn("[ExternalApi] #{uri.host} responded #{response.code}: #{response.body.to_s.truncate(300)}")
      return nil
    end

    JSON.parse(response.body)
  rescue URI::InvalidURIError, JSON::ParserError, SocketError, SystemCallError, Timeout::Error, OpenSSL::SSL::SSLError, Net::HTTPBadResponse => e
    Rails.logger.warn("[ExternalApi] #{uri&.host} request failed: #{e.class}: #{e.message}")
    nil
  end
end
