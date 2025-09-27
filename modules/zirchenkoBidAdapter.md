## Overview

**Module Name**: Zirchenko Bidder Adapter  
**Module Type**: Bidder Adapter  
**Maintainer**: support@zirchenko.ua  

## Description

The Zirchenko Bidder Adapter connects Prebid.js with the Zirchenko demand platform to fetch banner ad bids. It sends bid requests to the Zirchenko auction server (`http://prebid.zirchenko.ua/auction`) and processes responses to deliver bids to Prebid.js for header bidding.

# Test Parameters

```javascript
var adUnits = [
  {
    code: 'div-test-div',
    mediaTypes: {
      banner: {
        sizes: [[300, 200], [300, 600]]
      }
    },
    bids: [{
      bidder: 'zirchenko',
      params: {
        aid: 350975
      }
    }]
  }
];