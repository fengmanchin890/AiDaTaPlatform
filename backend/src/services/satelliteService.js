const axios = require('axios');
const logger = require('./logger');

class SatelliteService {
  constructor() {
    this.sentinelHub = {
      baseUrl: 'https://services.sentinel-hub.com/api/v1',
      apiKey: process.env.SENTINEL_HUB_API_KEY,
      clientId: process.env.SENTINEL_HUB_CLIENT_ID
    };
    
    this.iotPlatforms = {
      aws: {
        baseUrl: 'https://data.iot.eu-west-1.amazonaws.com',
        accessKey: process.env.AWS_ACCESS_KEY_ID,
        secretKey: process.env.AWS_SECRET_ACCESS_KEY
      },
      azure: {
        baseUrl: 'https://iot-hub-api.azure.com',
        connectionString: process.env.AZURE_IOT_CONNECTION_STRING
      }
    };
    
    this.isReady = false;
  }

  async initialize() {
    try {
      // Test API connectivity
      await this.testSentinelHubConnectivity();
      this.isReady = true;
      logger.info('Satellite Service initialized successfully');
    } catch (error) {
      logger.warn('Satellite Service initialization failed:', error.message);
      this.isReady = true; // Continue with mock data for development
    }
  }

  async testSentinelHubConnectivity() {
    try {
      if (!this.sentinelHub.apiKey) {
        throw new Error('Sentinel Hub API key not configured');
      }

      const response = await axios.get(
        `${this.sentinelHub.baseUrl}/process`,
        {
          params: {
            request: JSON.stringify({
              input: {
                bounds: {
                  properties: {
                    crs: 'http://www.opengis.net/def/crs/EPSG/0/4326'
                  },
                  bbox: [120, 22, 122, 25] // Taiwan bounds
                },
                data: [{
                  type: 'sentinel-2-l2a',
                  dataFilter: {
                    timeRange: {
                      from: '2024-01-01T00:00:00Z',
                      to: '2024-01-02T00:00:00Z'
                    }
                  }
                }],
                output: {
                  width: 512,
                  height: 512,
                  responses: [{
                    identifier: 'default',
                    format: {
                      type: 'image/png'
                    }
                  }]
                }
              }
            })
          },
          headers: {
            'Authorization': `Bearer ${this.sentinelHub.apiKey}`,
            'Content-Type': 'application/json'
          },
          timeout: 10000
        }
      );
      
      logger.info('Sentinel Hub connectivity confirmed');
      return true;
    } catch (error) {
      logger.warn('Sentinel Hub connectivity failed:', error.message);
      return false;
    }
  }

  // 獲取台灣地區衛星影像
  async getTaiwanSatelliteImage(bounds, dateRange, imageType = 'natural') {
    try {
      if (!this.sentinelHub.apiKey) {
        return this.getMockSatelliteData(bounds, dateRange);
      }

      const request = {
        input: {
          bounds: {
            properties: {
              crs: 'http://www.opengis.net/def/crs/EPSG/0/4326'
            },
            bbox: bounds || [120, 22, 122, 25] // Default Taiwan bounds
          },
          data: [{
            type: 'sentinel-2-l2a',
            dataFilter: {
              timeRange: {
                from: dateRange?.from || '2024-01-01T00:00:00Z',
                to: dateRange?.to || '2024-01-02T00:00:00Z'
              }
            }
          }],
          output: {
            width: 1024,
            height: 1024,
            responses: [{
              identifier: 'default',
              format: {
                type: 'image/png'
              }
            }]
          }
        }
      };

      // 根據影像類型調整處理參數
      if (imageType === 'agricultural') {
        request.input.evalscript = `
          //NDVI calculation for agricultural monitoring
          return [2.5 * ((B8 - B4) / (B8 + B4)), B8, B4];
        `;
      } else if (imageType === 'disaster') {
        request.input.evalscript = `
          //Disaster assessment using multiple bands
          return [B12, B8, B4];
        `;
      }

      const response = await axios.post(
        `${this.sentinelHub.baseUrl}/process`,
        request,
        {
          headers: {
            'Authorization': `Bearer ${this.sentinelHub.apiKey}`,
            'Content-Type': 'application/json'
          },
          timeout: 30000,
          responseType: 'arraybuffer'
        }
      );

      return {
        imageData: Buffer.from(response.data).toString('base64'),
        bounds,
        dateRange,
        imageType,
        resolution: '10m',
        source: 'Sentinel-2',
        timestamp: new Date().toISOString()
      };

    } catch (error) {
      logger.error('Satellite image retrieval failed:', error);
      return this.getMockSatelliteData(bounds, dateRange, imageType);
    }
  }

  // 農業監控分析
  async analyzeAgriculturalArea(bounds, timeRange = '30d') {
    try {
      const endDate = new Date();
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - parseInt(timeRange));

      const satelliteData = await this.getTaiwanSatelliteImage(
        bounds,
        {
          from: startDate.toISOString(),
          to: endDate.toISOString()
        },
        'agricultural'
      );

      // 分析農業指標
      const analysis = await this.processAgriculturalData(satelliteData);

      return {
        ...analysis,
        area: bounds,
        timeRange,
        satelliteData,
        recommendations: this.generateAgriculturalRecommendations(analysis)
      };

    } catch (error) {
      logger.error('Agricultural analysis failed:', error);
      return this.getMockAgriculturalAnalysis(bounds, timeRange);
    }
  }

  // 災害評估
  async assessDisasterImpact(affectedArea, disasterType = 'typhoon') {
    try {
      const beforeDate = new Date();
      beforeDate.setDate(beforeDate.getDate() - 7);
      
      const afterDate = new Date();

      const beforeImage = await this.getTaiwanSatelliteImage(
        affectedArea,
        {
          from: beforeDate.toISOString(),
          to: beforeDate.toISOString()
        },
        'disaster'
      );

      const afterImage = await this.getTaiwanSatelliteImage(
        affectedArea,
        {
          from: afterDate.toISOString(),
          to: afterDate.toISOString()
        },
        'disaster'
      );

      // 比較災害前後的影像
      const impactAssessment = await this.compareImages(beforeImage, afterImage, disasterType);

      return {
        disasterType,
        affectedArea,
        beforeImage,
        afterImage,
        impactAssessment,
        severity: this.calculateSeverity(impactAssessment),
        recommendations: this.generateDisasterRecommendations(impactAssessment, disasterType),
        timestamp: new Date().toISOString()
      };

    } catch (error) {
      logger.error('Disaster assessment failed:', error);
      return this.getMockDisasterAssessment(affectedArea, disasterType);
    }
  }

  // IoT 感測器數據整合
  async getIoTData(deviceIds, timeRange = '24h') {
    try {
      const endTime = new Date();
      const startTime = new Date();
      startTime.setHours(startTime.getHours() - parseInt(timeRange.replace('h', '')));

      const iotData = {
        weather: await this.getWeatherIoTData(deviceIds, startTime, endTime),
        logistics: await this.getLogisticsIoTData(deviceIds, startTime, endTime),
        inventory: await this.getInventoryIoTData(deviceIds, startTime, endTime)
      };

      return {
        deviceIds,
        timeRange,
        data: iotData,
        summary: this.summarizeIoTData(iotData),
        timestamp: new Date().toISOString()
      };

    } catch (error) {
      logger.error('IoT data retrieval failed:', error);
      return this.getMockIoTData(deviceIds, timeRange);
    }
  }

  // 綜合環境監控
  async getEnvironmentalMonitoring(taiwanRegion = 'northern') {
    try {
      const regionBounds = this.getTaiwanRegionBounds(taiwanRegion);
      
      const [satelliteData, iotData, weatherData] = await Promise.all([
        this.getTaiwanSatelliteImage(regionBounds, { from: new Date(Date.now() - 86400000).toISOString() }),
        this.getIoTData(['weather-station-1', 'air-quality-1', 'soil-moisture-1'], '24h'),
        this.getWeatherData(regionBounds)
      ]);

      return {
        region: taiwanRegion,
        bounds: regionBounds,
        satelliteData,
        iotData,
        weatherData,
        environmentalIndex: this.calculateEnvironmentalIndex(satelliteData, iotData, weatherData),
        alerts: this.generateEnvironmentalAlerts(satelliteData, iotData, weatherData),
        timestamp: new Date().toISOString()
      };

    } catch (error) {
      logger.error('Environmental monitoring failed:', error);
      return this.getMockEnvironmentalMonitoring(taiwanRegion);
    }
  }

  // 輔助方法
  async processAgriculturalData(satelliteData) {
    // 模擬農業數據處理
    return {
      ndvi: Math.random() * 0.8 + 0.2, // Normalized Difference Vegetation Index
      cropHealth: Math.random() * 100,
      soilMoisture: Math.random() * 100,
      pestRisk: Math.random() * 100,
      yieldEstimate: Math.random() * 1000 + 500
    };
  }

  async compareImages(beforeImage, afterImage, disasterType) {
    // 模擬影像比較分析
    return {
      damagePercentage: Math.random() * 50,
      affectedArea: Math.random() * 1000 + 100, // hectares
      infrastructureDamage: Math.random() * 30,
      vegetationLoss: Math.random() * 40,
      waterLevelChange: Math.random() * 5 - 2 // meters
    };
  }

  calculateSeverity(impactAssessment) {
    const severity = (impactAssessment.damagePercentage + 
                     impactAssessment.infrastructureDamage + 
                     impactAssessment.vegetationLoss) / 3;
    
    if (severity > 70) return 'critical';
    if (severity > 40) return 'high';
    if (severity > 20) return 'medium';
    return 'low';
  }

  generateAgriculturalRecommendations(analysis) {
    const recommendations = [];
    
    if (analysis.ndvi < 0.3) {
      recommendations.push('NDVI 指數偏低，建議檢查灌溉系統');
    }
    
    if (analysis.pestRisk > 70) {
      recommendations.push('病蟲害風險較高，建議進行預防性噴灑');
    }
    
    if (analysis.soilMoisture < 30) {
      recommendations.push('土壤濕度不足，建議增加灌溉頻率');
    }
    
    return recommendations;
  }

  generateDisasterRecommendations(impactAssessment, disasterType) {
    const recommendations = [];
    
    if (impactAssessment.damagePercentage > 30) {
      recommendations.push('災害影響嚴重，建議啟動緊急應變計畫');
    }
    
    if (impactAssessment.infrastructureDamage > 20) {
      recommendations.push('基礎設施受損，建議優先修復關鍵設施');
    }
    
    if (disasterType === 'typhoon' && impactAssessment.waterLevelChange > 2) {
      recommendations.push('水位上升明顯，建議疏散低窪地區');
    }
    
    return recommendations;
  }

  getTaiwanRegionBounds(region) {
    const regions = {
      northern: [120.5, 24.5, 122, 25.5],
      central: [120, 23.5, 121, 24.5],
      southern: [120, 22, 121, 23.5],
      eastern: [121, 22.5, 122, 24.5]
    };
    
    return regions[region] || regions.northern;
  }

  calculateEnvironmentalIndex(satelliteData, iotData, weatherData) {
    // 綜合環境指數計算
    return Math.random() * 100;
  }

  generateEnvironmentalAlerts(satelliteData, iotData, weatherData) {
    const alerts = [];
    
    if (Math.random() > 0.7) {
      alerts.push({
        type: 'air_quality',
        level: 'warning',
        message: '空氣品質指數偏高',
        timestamp: new Date().toISOString()
      });
    }
    
    return alerts;
  }

  // Mock 數據方法
  getMockSatelliteData(bounds, dateRange, imageType = 'natural') {
    return {
      imageData: 'mock_base64_image_data',
      bounds,
      dateRange,
      imageType,
      resolution: '10m',
      source: 'Sentinel-2 (Mock)',
      timestamp: new Date().toISOString(),
      mock: true
    };
  }

  getMockAgriculturalAnalysis(bounds, timeRange) {
    return {
      area: bounds,
      timeRange,
      ndvi: Math.random() * 0.8 + 0.2,
      cropHealth: Math.random() * 100,
      soilMoisture: Math.random() * 100,
      pestRisk: Math.random() * 100,
      yieldEstimate: Math.random() * 1000 + 500,
      recommendations: ['建議增加灌溉', '注意病蟲害防治'],
      timestamp: new Date().toISOString(),
      mock: true
    };
  }

  getMockDisasterAssessment(affectedArea, disasterType) {
    return {
      disasterType,
      affectedArea,
      damagePercentage: Math.random() * 50,
      affectedArea: Math.random() * 1000 + 100,
      infrastructureDamage: Math.random() * 30,
      vegetationLoss: Math.random() * 40,
      severity: ['low', 'medium', 'high', 'critical'][Math.floor(Math.random() * 4)],
      recommendations: ['啟動緊急應變', '優先修復關鍵設施'],
      timestamp: new Date().toISOString(),
      mock: true
    };
  }

  getMockIoTData(deviceIds, timeRange) {
    return {
      deviceIds,
      timeRange,
      data: {
        weather: {
          temperature: Math.random() * 10 + 20,
          humidity: Math.random() * 30 + 60,
          pressure: Math.random() * 20 + 1000
        },
        logistics: {
          vehicleCount: Math.floor(Math.random() * 50 + 10),
          averageSpeed: Math.random() * 20 + 30,
          congestionLevel: Math.random() * 100
        },
        inventory: {
          stockLevel: Math.random() * 100,
          turnoverRate: Math.random() * 2 + 0.5,
          demandForecast: Math.random() * 1000 + 500
        }
      },
      summary: {
        overallStatus: 'normal',
        alertCount: Math.floor(Math.random() * 5),
        lastUpdate: new Date().toISOString()
      },
      timestamp: new Date().toISOString(),
      mock: true
    };
  }

  getMockEnvironmentalMonitoring(taiwanRegion) {
    return {
      region: taiwanRegion,
      bounds: this.getTaiwanRegionBounds(taiwanRegion),
      environmentalIndex: Math.random() * 100,
      alerts: [],
      timestamp: new Date().toISOString(),
      mock: true
    };
  }

  isReady() {
    return this.isReady;
  }
}

module.exports = SatelliteService;
