class Portfolio < ApplicationRecord
    validates :user_id, presence: true
    validates :num_shares, presence: true

    # The buy/sell form sends formType along with the portfolio params. The
    # controller reads it from params; the model only needs to accept it.
    attr_accessor :formType

    belongs_to :user

    belongs_to :stocks,
        primary_key: :symbol,
        foreign_key: :symbol,
        class_name: :Stock
end
