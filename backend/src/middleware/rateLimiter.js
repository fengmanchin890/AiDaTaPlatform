const { RateLimiterMemory } = require('rate-limiter-flexible');

const rateLimiter = new RateLimiterMemory({
  points: 100, // 100 次请求
  duration: 15 * 60, // 每 15 分钟
});

const rateLimiterMiddleware = (req, res, next) => {
  rateLimiter.consume(req.ip)
    .then(() => {
      next();
    })
    .catch(() => {
      res.status(429).json({
        success: false,
        error: 'Too many requests from this IP, please try again later.'
      });
    });
};

module.exports = rateLimiterMiddleware;

