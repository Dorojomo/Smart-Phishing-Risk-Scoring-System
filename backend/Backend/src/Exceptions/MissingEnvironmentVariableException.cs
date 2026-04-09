namespace Backend.Exceptions
{
    public class MissingEnvironmentVariableException : Exception
    {
        public string VariableName { get; }
        
        public MissingEnvironmentVariableException(string variableName) : base($"Missing environment variable: {variableName}")    
        {
            VariableName = variableName;
        }

        public static string GetEnvironmentVariableOrThrowException(string variableName)
        {
            var environmentVariable = Environment.GetEnvironmentVariable(variableName);
            if (string.IsNullOrWhiteSpace(environmentVariable)) {throw new MissingEnvironmentVariableException(variableName);}
            return environmentVariable;
        }
    }
}