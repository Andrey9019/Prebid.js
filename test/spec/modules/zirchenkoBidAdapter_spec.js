import { expect } from 'chai';
import { spec } from '../../../modules/zirchenkoBidAdapter.js';
import { newBidder } from 'src/adapters/bidderFactory.js';

describe('ZirchenkoBidAdapter', () => {
  describe('inherited functions', () => {
    const adapter = newBidder(spec);
    it('exists and is a function', () => {
      expect(adapter.callBids).to.exist.and.to.be.a('function');
    });
  });

  describe('isBidRequestValid', () => {
    it('should return true when required params are present', () => {
      const bid = {
        bidder: 'zirchenko',
        params: { aid: 350975 },
        sizes: [[300, 200]],
        adUnitCode: 'div-test-div'
      };
      expect(spec.isBidRequestValid(bid)).to.be.true;
    });

    it('should return false when aid is missing', () => {
      const bid = {
        bidder: 'zirchenko',
        params: {},
        sizes: [[300, 200]],
        adUnitCode: 'div-test-div'
      };
      expect(spec.isBidRequestValid(bid)).to.be.false;
    });

    it('should return false when sizes is missing or empty', () => {
      const bid = {
        bidder: 'zirchenko',
        params: { aid: 350975 },
        sizes: [],
        adUnitCode: 'div-test-div'
      };
      expect(spec.isBidRequestValid(bid)).to.be.false;
    });

    it('should return false when adUnitCode is missing', () => {
      const bid = {
        bidder: 'zirchenko',
        params: { aid: 350975 },
        sizes: [[300, 200]]
      };
      expect(spec.isBidRequestValid(bid)).to.be.false;
    });
  });

  describe('buildRequests', () => {
    const validBidRequests = [
      {
        bidder: 'zirchenko',
        bidId: '123',
        adUnitCode: 'div-test-div',
        sizes: [[300, 200], [300, 600]],
        params: { aid: 350975 }
      }
    ];

    it('should create a POST request with correct payload', () => {
      const request = spec.buildRequests(validBidRequests);
      expect(request).to.be.an('object');
      expect(request.method).to.equal('POST');
      expect(request.url).to.equal('http://prebid.zirchenko.ua/auction');
      const payload = JSON.parse(request.data);
      expect(payload.bids).to.be.an('array').with.lengthOf(1);
      expect(payload.bids[0]).to.deep.equal({
        requestId: '123',
        adUnitCode: 'div-test-div',
        sizes: [[300, 200], [300, 600]],
        aid: 350975
      });
      expect(payload.auctionTimestamp).to.exist;
    });

    it('should handle empty bid requests', () => {
      const request = spec.buildRequests([]);
      expect(request).to.be.an('object');
      expect(request.method).to.equal('POST');
      expect(request.url).to.equal('http://prebid.zirchenko.ua/auction');
      const payload = JSON.parse(request.data);
      expect(payload.bids).to.be.an('array').that.is.empty;
    });
  });

  describe('interpretResponse', () => {
    const serverResponse = {
      body: JSON.stringify({
        bids: [
          {
            requestId: '123',
            cpm: 2.5,
            currency: 'USD',
            ad: '<div>Zirchenko Ad</div>',
            width: 300,
            height: 200,
            creativeId: 'ad1'
          }
        ]
      })
    };

    it('should parse valid server response into bids', () => {
      const bids = spec.interpretResponse(serverResponse);
      expect(bids).to.be.an('array').with.lengthOf(1);
      expect(bids[0]).to.deep.equal({
        requestId: '123',
        bidderCode: 'zirchenko',
        cpm: 2.5,
        currency: 'USD',
        ad: '<div>Zirchenko Ad</div>',
        width: 300,
        height: 200,
        creativeId: 'ad1',
        ttl: 300,
        netRevenue: true
      });
    });
  });
});
