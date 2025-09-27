/* eslint-disable no-console */
import { registerBidder } from '../src/adapters/bidderFactory.js';
import { BANNER } from '../src/mediaTypes.js';

const BIDDER_CODE = 'zirchenko';
const AUCTION_PATH = 'http://prebid.zirchenko.ua/auction';

export const spec = {
  code: BIDDER_CODE,
  supportedMediaTypes: [BANNER],

  isBidRequestValid: (bid) => {
    if (!bid.params || typeof bid.params.aid !== 'number') {
      console.warn(`[Zirchenko Bidder] Missing or invalid 'aid':`, bid);
      return false;
    }
    if (!bid.sizes || !Array.isArray(bid.sizes) || bid.sizes.length === 0) {
      console.warn(`[Zirchenko Bidder] Missing or invalid 'sizes':`, bid);
      return false;
    }
    if (!bid.adUnitCode || typeof bid.adUnitCode !== 'string') {
      console.warn(`[Zirchenko Bidder] Missing or invalid 'adUnitCode':`, bid);
      return false;
    }
    return true;
  },

  buildRequests: (validBidRequests) => {
    const payload = {
      bids: validBidRequests.map(bid => ({
        requestId: bid.bidId,
        adUnitCode: bid.adUnitCode,
        sizes: bid.sizes,
        aid: bid.params.aid
      })),
      auctionTimestamp: new Date().toISOString()
    };

    return {
      method: 'POST',
      url: AUCTION_PATH,
      data: JSON.stringify(payload)
    };
  },

  interpretResponse: (serverResponse) => {
    const bidResponses = [];
    try {
      const response = JSON.parse(serverResponse.body);
      if (response.bids && Array.isArray(response.bids)) {
        response.bids.forEach(serverBid => {
          bidResponses.push({
            requestId: serverBid.requestId,
            bidderCode: BIDDER_CODE,
            cpm: serverBid.cpm || 0,
            currency: serverBid.currency || 'USD',
            ad: serverBid.ad || '',
            width: serverBid.width || 300,
            height: serverBid.height || 200,
            creativeId: serverBid.creativeId || '',
            ttl: 300,
            netRevenue: true
          });
        });
      }
    } catch (error) {
      console.error('Zirchenko: Response parse error', error);
    }
    return bidResponses;
  }
};

registerBidder(spec)
