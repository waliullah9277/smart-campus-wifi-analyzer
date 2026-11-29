
clc;
clear;
close all;

% 1. Campus configuration
campusWidth = 100;
campusHeight = 100;
gridStep = 5;

% 2. Router configuration
routerX = 50;
routerY = 50;
txPower = 20;         % dBm
frequency = 2.4e9;    % Hz

% 3. Simulation parameters
c = 3e8;
d0 = 1;
n = 3;                % Assumed path loss exponent
threshold = -70;      % Illustrative coverage threshold (dBm)

% 4. Create campus grid
x = 0:gridStep:campusWidth;
y = 0:gridStep:campusHeight;

[X, Y] = meshgrid(x, y);

% 5. Calculate distance from router
distance = sqrt((X-routerX).^2 + (Y-routerY).^2);
distance = max(distance, d0);

% 6. Calculate reference path loss
PL0 = 20 * log10(4*pi*d0*frequency/c);

% 7. Log-distance path loss model
pathLoss = PL0 + 10*n*log10(distance/d0);

% 8. Received signal power
signalStrength = txPower - pathLoss;

% 9. Estimate coverage percentage
covered = signalStrength >= threshold;
coveragePercent = 100 * sum(covered(:)) / numel(covered);

% 10. Display coverage heatmap
figure;
imagesc(x, y, signalStrength);
set(gca, 'YDir', 'normal');
axis equal tight;
colormap(parula);
colorbar;

hold on;
plot(routerX, routerY, 'ko', ...
    'MarkerFaceColor', 'w', 'MarkerSize', 8);
hold off;

title('Campus Wi-Fi Signal Strength');
xlabel('Campus Width (meters)');
ylabel('Campus Height (meters)');

% 11. Prepare JSON output
result.project = 'Smart Campus Wi-Fi Analyzer';
result.model = 'Log-distance path loss';
result.frequencyGHz = frequency / 1e9;
result.txPowerDbm = txPower;
result.routerX = routerX;
result.routerY = routerY;
result.xMeters = x;
result.yMeters = y;
result.signalDbm = round(signalStrength, 2);
result.thresholdDbm = threshold;
result.coveragePercent = round(coveragePercent, 2);

% 12. Export JSON
jsonData = jsonencode(result);

fid = fopen('wifi_coverage.json', 'w');

if fid == -1
    error('Unable to create JSON file');
end

fprintf(fid, '%s', jsonData);
fclose(fid);

fprintf('Estimated coverage: %.2f%%\n', coveragePercent);
disp('Simulation completed. JSON file created.');
