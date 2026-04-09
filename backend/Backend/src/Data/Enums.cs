namespace Backend.Data.Enums
{
    public enum ScanStatus
    {
        Pending,
        Processing,
        Success,
        Failure
    }
    
    public enum ScanEngine
    {
        Unknown,        
        AI_Model_V1,    
        AI_Model_V2,   
        AI_Model_V3,   
    }
    public enum UserRole
    {
        User,
        Admin,
        Manager
    }
}