class CompanyAbout < ApplicationRecord
    belongs_to :stock
    validates_presence_of :data

    # The frontend shows a placeholder when about.status == "ERROR".
    UNAVAILABLE = { status: "ERROR" }.to_json.freeze

    # Returns a new record, or nil if the API call failed. Errors are not cached,
    # since cached abouts are kept for 6 months.
    def self.fetch_data(stock)
        about = ExternalApi.get_json("https://api.polygon.io/v3/reference/tickers/#{stock.symbol}?apiKey=#{ENV['POLYGON_KEY']}")
        return nil unless about.is_a?(Hash) && about['results'].present?

        CompanyAbout.create(
            stock: stock,
            # stored as a JSON string to match existing rows; parsed in the view
            data: about.to_json
        )
    end
end
