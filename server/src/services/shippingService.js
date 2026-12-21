/**
 * Modular Shipping Integration Architecture for Arihant
 *
 * Supports swapping seamlessly between:
 *  - manual (default: admin assigns courier, AWB/tracking URL manually)
 *  - shiprocket (ready for SHIPROCKET_EMAIL / SHIPROCKET_PASSWORD)
 *  - delhivery (ready for DELHIVERY_API_TOKEN)
 */

const buildTrackingUrl = (courierName = '', trackingNumber = '') => {
  if (!trackingNumber) return '';
  const name = courierName.toLowerCase();
  if (name.includes('bluedart') || name.includes('blue dart')) {
    return `https://www.bluedart.com/tracking?trackno=${encodeURIComponent(trackingNumber)}`;
  }
  if (name.includes('delhivery')) {
    return `https://www.delhivery.com/track/package/${encodeURIComponent(trackingNumber)}`;
  }
  if (name.includes('dtdc')) {
    return `https://www.dtdc.in/tracking/tracking_results.asp?Ttype=awb_no&strCnno=${encodeURIComponent(trackingNumber)}`;
  }
  if (name.includes('shiprocket')) {
    return `https://shiprocket.co/tracking/${encodeURIComponent(trackingNumber)}`;
  }
  return '';
};

const manualAdapter = {
  name: 'manual',
  async checkServiceability({ pincode }) {
    const validIndianPin = /^[1-9][0-9]{5}$/.test(String(pincode || '').trim());
    return {
      serviceable: validIndianPin,
      provider: 'manual',
      codAvailable: validIndianPin,
      estimatedDays: validIndianPin ? '3–6 business days' : null,
      message: validIndianPin
        ? 'Delivery available across India via our insured courier partners.'
        : 'Please enter a valid 6-digit Indian pincode.',
    };
  },
  async createShipment({ order, courierName, trackingNumber, trackingUrl, estimatedDeliveryDate }) {
    return {
      provider: 'manual',
      courierName: courierName || 'Arihant Express Partner',
      trackingNumber: trackingNumber || '',
      awbCode: trackingNumber || '',
      trackingUrl: trackingUrl || buildTrackingUrl(courierName, trackingNumber),
      shipmentId: order.shipmentId || `MAN-${Date.now()}`,
      estimatedDeliveryDate:
        estimatedDeliveryDate || new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
      status: 'shipped',
    };
  },
  async trackShipment({ trackingNumber, courierName }) {
    return {
      provider: 'manual',
      trackingNumber,
      courierName,
      trackingUrl: buildTrackingUrl(courierName, trackingNumber),
      status: 'Tracking managed via order status updates.',
    };
  },
};

const shiprocketAdapter = {
  name: 'shiprocket',
  isConfigured() {
    return Boolean(process.env.SHIPROCKET_EMAIL && process.env.SHIPROCKET_PASSWORD);
  },
  async checkServiceability(payload) {
    if (!this.isConfigured()) {
      return {
        ...(await manualAdapter.checkServiceability(payload)),
        note: 'Shiprocket credentials not configured yet; using standard pan-India check.',
      };
    }
    // Live Shiprocket serviceability integration hook:
    // Authenticate via POST https://apiv2.shiprocket.in/v1/external/auth/login
    // Query GET https://apiv2.shiprocket.in/v1/external/courier/serviceability/
    return {
      ...(await manualAdapter.checkServiceability(payload)),
      provider: 'shiprocket',
    };
  },
  async createShipment(payload) {
    if (!this.isConfigured()) {
      return manualAdapter.createShipment(payload);
    }
    // Live Shiprocket order creation hook:
    // POST https://apiv2.shiprocket.in/v1/external/orders/create/adhoc
    return {
      ...(await manualAdapter.createShipment(payload)),
      provider: 'shiprocket',
    };
  },
  async trackShipment(payload) {
    return manualAdapter.trackShipment(payload);
  },
};

const delhiveryAdapter = {
  name: 'delhivery',
  isConfigured() {
    return Boolean(process.env.DELHIVERY_API_TOKEN);
  },
  async checkServiceability(payload) {
    if (!this.isConfigured()) {
      return manualAdapter.checkServiceability(payload);
    }
    return {
      ...(await manualAdapter.checkServiceability(payload)),
      provider: 'delhivery',
    };
  },
  async createShipment(payload) {
    if (!this.isConfigured()) {
      return manualAdapter.createShipment(payload);
    }
    return {
      ...(await manualAdapter.createShipment(payload)),
      provider: 'delhivery',
    };
  },
  async trackShipment(payload) {
    return manualAdapter.trackShipment(payload);
  },
};

const adapters = {
  manual: manualAdapter,
  shiprocket: shiprocketAdapter,
  delhivery: delhiveryAdapter,
};

export const getShippingAdapter = (providerName = '') => {
  const key = (providerName || process.env.SHIPPING_PROVIDER || 'manual').toLowerCase();
  return adapters[key] || manualAdapter;
};

export const shippingProviders = Object.keys(adapters);
