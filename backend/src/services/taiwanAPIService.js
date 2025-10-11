const axios = require('axios');
const logger = require('./logger');

class TaiwanAPIService {
  constructor() {
    this.baseUrls = {
      weather: 'https://opendata.cwb.gov.tw/api/v1/rest/datastore',
      blackCat: 'https://www.t-cat.com.tw/api',
      sevenEleven: 'https://api.7-11.com.tw',
      transportation: 'https://ptx.transportdata.tw/MOTC/v2',
      taiwanStock: 'https://openapi.twse.com.tw/v1',
      gdp: 'https://statdb.dgbas.gov.tw/api'
    };
    
    this.apiKeys = {
      weather: process.env.CWB_API_KEY,
      transportation: process.env.PTX_API_KEY,
      blackCat: process.env.BLACKCAT_API_KEY,
      sevenEleven: process.env.SEVENELEVEN_API_KEY
    };
    
    this._ready = false;
  }

  async initialize() {
    try {
      // Test API connectivity
      await this.testAPIConnectivity();
      this._ready = true;
      logger.info('Taiwan API Service initialized successfully');
    } catch (error) {
      logger.warn('Taiwan API Service initialization failed:', error.message);
      // Continue without external APIs for development
      this._ready = true;
    }
  }

  async testAPIConnectivity() {
    const tests = [];
    
    if (this.apiKeys.weather) {
      tests.push(this.testWeatherAPI());
    }
    
    if (this.apiKeys.transportation) {
      tests.push(this.testTransportationAPI());
    }
    
    await Promise.allSettled(tests);
  }

  async testWeatherAPI() {
    try {
      const response = await axios.get(
        `${this.baseUrls.weather}/O-A0003-001`,
        {
          params: { Authorization: this.apiKeys.weather },
          timeout: 5000
        }
      );
      logger.info('Weather API connectivity confirmed');
      return true;
    } catch (error) {
      logger.warn('Weather API connectivity failed:', error.message);
      return false;
    }
  }

  async testTransportationAPI() {
    try {
      const response = await axios.get(
        `${this.baseUrls.transportation}/Bus/Route/City/Taipei`,
        {
          params: { $top: 1 },
          headers: { 'Authorization': `Bearer ${this.apiKeys.transportation}` },
          timeout: 5000
        }
      );
      logger.info('Transportation API connectivity confirmed');
      return true;
    } catch (error) {
      logger.warn('Transportation API connectivity failed:', error.message);
      return false;
    }
  }

  // 中央氣象局 API 整合
  async getWeatherData(location = '台北市') {
    try {
      if (!this.apiKeys.weather) {
        return this.getMockWeatherData(location);
      }

      // 獲取即時天氣資料
      const weatherResponse = await axios.get(
        `${this.baseUrls.weather}/O-A0003-001`,
        {
          params: {
            Authorization: this.apiKeys.weather,
            locationName: location,
            elementName: 'WDSD,TEMP,HUMD,PRES'
          },
          timeout: 10000
        }
      );

      const weatherData = weatherResponse.data.records.location[0];
      
      return {
        location: location,
        temperature: parseFloat(weatherData.weatherElement.find(e => e.elementName === 'TEMP')?.elementValue || '25'),
        humidity: parseFloat(weatherData.weatherElement.find(e => e.elementName === 'HUMD')?.elementValue || '70'),
        pressure: parseFloat(weatherData.weatherElement.find(e => e.elementName === 'PRES')?.elementValue || '1013'),
        windSpeed: parseFloat(weatherData.weatherElement.find(e => e.elementName === 'WDSD')?.elementValue || '5'),
        riskLevel: this.calculateWeatherRisk(weatherData),
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      logger.error('Weather API error:', error);
      return this.getMockWeatherData(location);
    }
  }

  async getTyphoonInfo() {
    try {
      if (!this.apiKeys.weather) {
        return this.getMockTyphoonInfo();
      }

      const response = await axios.get(
        `${this.baseUrls.weather}/W-C0033-001`,
        {
          params: { Authorization: this.apiKeys.weather },
          timeout: 10000
        }
      );

      const typhoonData = response.data.records.location;
      
      return {
        activeTyphoons: typhoonData.length,
        typhoons: typhoonData.map(typhoon => ({
          name: typhoon.typhoonInfo.name,
          intensity: typhoon.typhoonInfo.intensity,
          position: typhoon.typhoonInfo.position,
          riskLevel: this.calculateTyphoonRisk(typhoon)
        })),
        overallRisk: typhoonData.length > 0 ? 'high' : 'low',
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      logger.error('Typhoon API error:', error);
      return this.getMockTyphoonInfo();
    }
  }

  // 黑貓宅急便 API 整合
  async getLogisticsStatus(trackingNumber = null) {
    try {
      if (!this.apiKeys.blackCat) {
        return this.getMockLogisticsData();
      }

      // 模擬物流查詢
      const response = await axios.get(
        `${this.baseUrls.blackCat}/tracking`,
        {
          params: { trackingNumber },
          headers: { 'Authorization': `Bearer ${this.apiKeys.blackCat}` },
          timeout: 10000
        }
      );

      return {
        trackingNumber,
        status: response.data.status,
        location: response.data.currentLocation,
        estimatedDelivery: response.data.estimatedDelivery,
        delays: this.analyzeLogisticsDelays(response.data),
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      logger.error('Black Cat API error:', error);
      return this.getMockLogisticsData();
    }
  }

  // 7-11 物流 API 整合
  async getConvenienceStoreDelivery() {
    try {
      if (!this.apiKeys.sevenEleven) {
        return this.getMockConvenienceStoreData();
      }

      const response = await axios.get(
        `${this.baseUrls.sevenEleven}/delivery/status`,
        {
          headers: { 'Authorization': `Bearer ${this.apiKeys.sevenEleven}` },
          timeout: 10000
        }
      );

      return {
        serviceStatus: response.data.status,
        availableStores: response.data.availableStores,
        deliveryTime: response.data.averageDeliveryTime,
        restrictions: response.data.currentRestrictions,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      logger.error('7-11 API error:', error);
      return this.getMockConvenienceStoreData();
    }
  }

  // 交通運輸 API 整合
  async getTrafficConditions(city = '台北市') {
    try {
      if (!this.apiKeys.transportation) {
        return this.getMockTrafficData();
      }

      const response = await axios.get(
        `${this.baseUrls.transportation}/Traffic/RealTime/TrafficIncident/City/${city}`,
        {
          headers: { 'Authorization': `Bearer ${this.apiKeys.transportation}` },
          timeout: 10000
        }
      );

      return {
        city,
        incidents: response.data.map(incident => ({
          type: incident.IncidentType,
          description: incident.IncidentDescription,
          location: incident.IncidentLocation,
          severity: this.calculateTrafficSeverity(incident),
          impact: this.assessTrafficImpact(incident)
        })),
        overallCongestion: this.calculateOverallCongestion(response.data),
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      logger.error('Traffic API error:', error);
      return this.getMockTrafficData();
    }
  }

  // 整合所有台灣數據
  async getIntegratedTaiwanData() {
    try {
      const [weather, typhoon, logistics, convenience, traffic] = await Promise.allSettled([
        this.getWeatherData(),
        this.getTyphoonInfo(),
        this.getLogisticsStatus(),
        this.getConvenienceStoreDelivery(),
        this.getTrafficConditions()
      ]);

      const integratedData = {
        weather: weather.status === 'fulfilled' ? weather.value : null,
        typhoon: typhoon.status === 'fulfilled' ? typhoon.value : null,
        logistics: logistics.status === 'fulfilled' ? logistics.value : null,
        convenience: convenience.status === 'fulfilled' ? convenience.value : null,
        traffic: traffic.status === 'fulfilled' ? traffic.value : null,
        
        // 綜合風險評估
        overallRisk: this.calculateOverallRisk({
          weather: weather.value,
          typhoon: typhoon.value,
          logistics: logistics.value,
          traffic: traffic.value
        }),
        
        weatherRisk: weather.value?.riskLevel || 'medium',
        logisticsRisk: this.calculateLogisticsRisk(logistics.value),
        supplierRisk: this.calculateSupplierRisk(),
        
        timestamp: new Date().toISOString(),
        dataQuality: this.assessDataQuality([weather, typhoon, logistics, convenience, traffic])
      };

      return integratedData;
    } catch (error) {
      logger.error('Integrated Taiwan data error:', error);
      return this.getMockIntegratedData();
    }
  }

  // 風險計算方法
  calculateWeatherRisk(weatherData) {
    const temp = parseFloat(weatherData.weatherElement.find(e => e.elementName === 'TEMP')?.elementValue || '25');
    const humidity = parseFloat(weatherData.weatherElement.find(e => e.elementName === 'HUMD')?.elementValue || '70');
    const windSpeed = parseFloat(weatherData.weatherElement.find(e => e.elementName === 'WDSD')?.elementValue || '5');

    let risk = 'low';
    
    if (temp > 35 || temp < 5) risk = 'high';
    else if (temp > 30 || temp < 10) risk = 'medium';
    
    if (humidity > 85) risk = risk === 'high' ? 'high' : 'medium';
    if (windSpeed > 15) risk = 'high';
    
    return risk;
  }

  calculateTyphoonRisk(typhoonData) {
    const intensity = typhoonData.typhoonInfo.intensity;
    if (intensity.includes('強烈') || intensity.includes('強')) return 'high';
    if (intensity.includes('中度') || intensity.includes('中')) return 'medium';
    return 'low';
  }

  calculateLogisticsRisk(logisticsData) {
    if (!logisticsData) return 0.3;
    
    let risk = 0.2; // Base risk
    
    if (logisticsData.delays?.length > 0) risk += 0.3;
    if (logisticsData.status === 'delayed') risk += 0.4;
    if (logisticsData.status === 'cancelled') risk += 0.6;
    
    return Math.min(1, risk);
  }

  calculateSupplierRisk() {
    // Mock supplier risk calculation
    return Math.random() * 0.3 + 0.1;
  }

  calculateOverallRisk(data) {
    const risks = [];
    
    if (data.weather?.riskLevel === 'high') risks.push(0.8);
    else if (data.weather?.riskLevel === 'medium') risks.push(0.5);
    else risks.push(0.2);
    
    if (data.typhoon?.overallRisk === 'high') risks.push(0.9);
    else if (data.typhoon?.overallRisk === 'medium') risks.push(0.6);
    else risks.push(0.2);
    
    risks.push(this.calculateLogisticsRisk(data.logistics));
    risks.push(this.calculateSupplierRisk());
    
    const avgRisk = risks.reduce((a, b) => a + b, 0) / risks.length;
    
    if (avgRisk > 0.7) return 'high';
    if (avgRisk > 0.4) return 'medium';
    return 'low';
  }

  assessDataQuality(results) {
    const successCount = results.filter(r => r.status === 'fulfilled').length;
    return successCount / results.length;
  }

  // Mock 數據方法（用於開發和測試）
  getMockWeatherData(location) {
    return {
      location,
      temperature: Math.random() * 10 + 20,
      humidity: Math.random() * 30 + 60,
      pressure: Math.random() * 20 + 1000,
      windSpeed: Math.random() * 10 + 5,
      riskLevel: ['low', 'medium', 'high'][Math.floor(Math.random() * 3)],
      timestamp: new Date().toISOString(),
      mock: true
    };
  }

  getMockTyphoonInfo() {
    return {
      activeTyphoons: Math.floor(Math.random() * 3),
      typhoons: [],
      overallRisk: 'low',
      timestamp: new Date().toISOString(),
      mock: true
    };
  }

  getMockLogisticsData() {
    return {
      status: ['on_time', 'delayed', 'cancelled'][Math.floor(Math.random() * 3)],
      location: '桃園轉運站',
      estimatedDelivery: new Date(Date.now() + Math.random() * 86400000).toISOString(),
      delays: [],
      timestamp: new Date().toISOString(),
      mock: true
    };
  }

  getMockConvenienceStoreData() {
    return {
      serviceStatus: 'normal',
      availableStores: Math.floor(Math.random() * 1000) + 5000,
      deliveryTime: Math.floor(Math.random() * 60) + 30,
      restrictions: [],
      timestamp: new Date().toISOString(),
      mock: true
    };
  }

  getMockTrafficData() {
    return {
      city: '台北市',
      incidents: [],
      overallCongestion: ['low', 'medium', 'high'][Math.floor(Math.random() * 3)],
      timestamp: new Date().toISOString(),
      mock: true
    };
  }

  getMockIntegratedData() {
    return {
      weather: this.getMockWeatherData('台北市'),
      typhoon: this.getMockTyphoonInfo(),
      logistics: this.getMockLogisticsData(),
      convenience: this.getMockConvenienceStoreData(),
      traffic: this.getMockTrafficData(),
      overallRisk: 'medium',
      weatherRisk: 0.3,
      logisticsRisk: 0.4,
      supplierRisk: 0.2,
      timestamp: new Date().toISOString(),
      mock: true,
      dataQuality: 0.8
    };
  }

  // 輔助方法
  analyzeLogisticsDelays(data) {
    // 分析物流延遲情況
    return [];
  }

  calculateTrafficSeverity(incident) {
    // 計算交通事件嚴重程度
    return 'medium';
  }

  assessTrafficImpact(incident) {
    // 評估交通影響
    return 'local';
  }

  calculateOverallCongestion(incidents) {
    // 計算整體交通擁塞情況
    return 'low';
  }

  isReady() {
    return this._ready;
  }
}

module.exports = TaiwanAPIService;

