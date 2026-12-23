using Badil.Application.Common.Interfaces;
using Badil.Infrastructure.Data;
using Badil.Infrastructure.Services;
using Microsoft.Extensions.DependencyInjection;

namespace Badil.Infrastructure
{
    public static class DependencyInjection
    {
        public static IServiceCollection AddInfrastructureServices(this IServiceCollection services)
        {
            // Only the services required by the exam MVP are registered here.
            services.AddHttpContextAccessor();
            services.AddScoped<ICurrentUserService, CurrentUserService>();
            services.AddScoped<ITokenService, TokenService>();
            return services;
        }
    }
}
