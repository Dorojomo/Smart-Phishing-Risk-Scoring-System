using Backend.src.DTOs;

namespace Backend.Services
{
    public interface IScanService
    {
        Task<AiScanResultDto?> ScanUrlAsync(string url);
    }
}
