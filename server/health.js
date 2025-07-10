const fs = require('fs');
const path = require('path');

/**
 * Health check module for the Telegram MiniApp Marketplace
 */
class HealthChecker {
  constructor() {
    this.startTime = new Date();
    this.checks = {
      database: false,
      uploads: false,
      memory: false,
      disk: false
    };
  }

  /**
   * Check database connectivity
   */
  async checkDatabase(sequelize) {
    try {
      await sequelize.authenticate();
      this.checks.database = true;
      return { status: 'ok', message: 'Database connection successful' };
    } catch (error) {
      this.checks.database = false;
      return { status: 'error', message: `Database connection failed: ${error.message}` };
    }
  }

  /**
   * Check uploads directory
   */
  checkUploads(uploadsPath) {
    try {
      if (!fs.existsSync(uploadsPath)) {
        fs.mkdirSync(uploadsPath, { recursive: true });
      }
      
      // Test write permission
      const testFile = path.join(uploadsPath, '.health-test');
      fs.writeFileSync(testFile, 'test');
      fs.unlinkSync(testFile);
      
      this.checks.uploads = true;
      return { status: 'ok', message: 'Uploads directory is writable' };
    } catch (error) {
      this.checks.uploads = false;
      return { status: 'error', message: `Uploads directory check failed: ${error.message}` };
    }
  }

  /**
   * Check memory usage
   */
  checkMemory() {
    try {
      const memUsage = process.memoryUsage();
      const memUsageMB = {
        rss: Math.round(memUsage.rss / 1024 / 1024),
        heapTotal: Math.round(memUsage.heapTotal / 1024 / 1024),
        heapUsed: Math.round(memUsage.heapUsed / 1024 / 1024),
        external: Math.round(memUsage.external / 1024 / 1024)
      };

      // Check if memory usage is reasonable (less than 500MB)
      const isHealthy = memUsageMB.rss < 500;
      this.checks.memory = isHealthy;
      
      return {
        status: isHealthy ? 'ok' : 'warning',
        message: `Memory usage: ${memUsageMB.rss}MB RSS, ${memUsageMB.heapUsed}MB heap used`,
        data: memUsageMB
      };
    } catch (error) {
      this.checks.memory = false;
      return { status: 'error', message: `Memory check failed: ${error.message}` };
    }
  }

  /**
   * Check disk space
   */
  checkDisk(uploadsPath) {
    try {
      const stats = fs.statSync(uploadsPath);
      const freeSpace = require('child_process').execSync('df -h .').toString();
      
      this.checks.disk = true;
      return {
        status: 'ok',
        message: 'Disk space available',
        data: { freeSpace: freeSpace.split('\n')[1] }
      };
    } catch (error) {
      this.checks.disk = false;
      return { status: 'error', message: `Disk check failed: ${error.message}` };
    }
  }

  /**
   * Get overall health status
   */
  getOverallStatus() {
    const allChecks = Object.values(this.checks);
    const passedChecks = allChecks.filter(check => check).length;
    const totalChecks = allChecks.length;
    
    if (passedChecks === totalChecks) {
      return 'healthy';
    } else if (passedChecks > totalChecks / 2) {
      return 'degraded';
    } else {
      return 'unhealthy';
    }
  }

  /**
   * Get uptime
   */
  getUptime() {
    const now = new Date();
    const uptime = now - this.startTime;
    return {
      startTime: this.startTime.toISOString(),
      uptimeMs: uptime,
      uptimeFormatted: this.formatUptime(uptime)
    };
  }

  /**
   * Format uptime in human readable format
   */
  formatUptime(ms) {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 0) return `${days}d ${hours % 24}h ${minutes % 60}m`;
    if (hours > 0) return `${hours}h ${minutes % 60}m`;
    if (minutes > 0) return `${minutes}m ${seconds % 60}s`;
    return `${seconds}s`;
  }

  /**
   * Run all health checks
   */
  async runAllChecks(sequelize, uploadsPath) {
    const results = {
      status: 'checking',
      timestamp: new Date().toISOString(),
      checks: {},
      uptime: this.getUptime()
    };

    // Run all checks
    results.checks.database = await this.checkDatabase(sequelize);
    results.checks.uploads = this.checkUploads(uploadsPath);
    results.checks.memory = this.checkMemory();
    results.checks.disk = this.checkDisk(uploadsPath);

    // Determine overall status
    results.status = this.getOverallStatus();

    return results;
  }
}

module.exports = HealthChecker; 