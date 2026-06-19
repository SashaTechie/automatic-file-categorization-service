using System.Text;
using System.Text.Json;
using server.Data;

namespace server.Services;

public class AiServiceClient
{
    private readonly HttpClient _httpClient;
    private readonly string _baseUrl = "http://localhost:8000";

    public AiServiceClient(HttpClient httpClient)
    {
        _httpClient = httpClient;
    }

    public async Task<CategorizationResponse?> CategorizeAsync(
        string presignedUrl, 
        string mimeType, 
        int depth, 
        Dictionary<string, List<string>> tagsByLevel)
    {
        var requestBody = new
        {
            fileUrl = presignedUrl,
            mimeType = mimeType,
            depth = depth,
            tagsByLevel = tagsByLevel
        };

        var json = JsonSerializer.Serialize(requestBody);
        var content = new StringContent(json, Encoding.UTF8, "application/json");

        var response = await _httpClient.PostAsync($"{_baseUrl}/categorize", content);
        
        if (!response.IsSuccessStatusCode)
        {
            var error = await response.Content.ReadAsStringAsync();
            throw new Exception($"Python сервис вернул ошибку: {response.StatusCode}. {error}");
        }

        var responseJson = await response.Content.ReadAsStringAsync();
        return JsonSerializer.Deserialize<CategorizationResponse>(responseJson, new JsonSerializerOptions
        {
            PropertyNameCaseInsensitive = true
        });
    }
}