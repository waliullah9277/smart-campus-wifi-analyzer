
clc;
clear;
close all;

%% 1. Campus configuration
campusWidth = 100;
campusHeight = 100;
gridStep = 5;

%% 2. Router configuration
routerX = 50;
routerY = 50;
txPower = 20;         % dBm
frequency = 2.4e9;    % Hz

%% 3. Simulation parameters
c = 3e8;
d0 = 1;
n = 3;
threshold = -70;

%% 4. Define campus walls
% Format: [x1, y1, x2, y2, attenuation_dB]
%
% Each row represents one wall:
% (x1,y1) = Starting point
% (x2,y2) = Ending point
% Last value = Wall attenuation

walls = [
    30, 15, 30, 85, 8;
    70, 15, 70, 85, 8;
    30, 35, 70, 35, 6;
    30, 70, 70, 70, 6
];

%% 5. Create campus grid
x = 0:gridStep:campusWidth;
y = 0:gridStep:campusHeight;

[X, Y] = meshgrid(x, y);

%% 6. Calculate distance from router
distance = sqrt((X-routerX).^2 + (Y-routerY).^2);
distance = max(distance, d0);

%% 7. Calculate reference path loss
PL0 = 20 * log10(4*pi*d0*frequency/c);

%% 8. Log-distance path loss model
pathLoss = PL0 + 10*n*log10(distance/d0);

%% 9. Calculate wall attenuation
wallAttenuation = zeros(size(X));
wallsCrossed = zeros(size(X));

for i = 1:size(X, 1)
    for j = 1:size(X, 2)

        targetX = X(i,j);
        targetY = Y(i,j);

        for k = 1:size(walls, 1)

            x1 = walls(k,1);
            y1 = walls(k,2);
            x2 = walls(k,3);
            y2 = walls(k,4);
            loss = walls(k,5);

            if checkWallIntersection( ...
                    routerX, routerY, ...
                    targetX, targetY, ...
                    x1, y1, x2, y2)

                wallAttenuation(i,j) = ...
                    wallAttenuation(i,j) + loss;

                wallsCrossed(i,j) = ...
                    wallsCrossed(i,j) + 1;

            end
        end
    end
end

%% 10. Calculate received signal strength
signalStrength = txPower - pathLoss - wallAttenuation;

%% 11. Calculate coverage percentage
covered = signalStrength >= threshold;

coveragePercent = ...
    100 * sum(covered(:)) / numel(covered);

%% 12. Display signal strength heatmap
figure;

imagesc(x, y, signalStrength);

set(gca, 'YDir', 'normal');
axis equal tight;

colormap(parula);
colorbar;

hold on;

% Router marker
plot(routerX, routerY, 'ko', ...
    'MarkerFaceColor', 'w', ...
    'MarkerSize', 8);

% Draw campus walls
for k = 1:size(walls, 1)

    plot( ...
        [walls(k,1), walls(k,3)], ...
        [walls(k,2), walls(k,4)], ...
        'k-', 'LineWidth', 4);

end

hold off;

title('Wi-Fi Signal Strength with Wall Attenuation');
xlabel('Campus Width (meters)');
ylabel('Campus Height (meters)');

%% 13. Prepare JSON output
result.project = 'Smart Campus Wi-Fi Analyzer';

result.model = 'Log-distance path loss with wall attenuation';

result.frequencyGHz = frequency / 1e9;
result.txPowerDbm = txPower;

result.routerX = routerX;
result.routerY = routerY;

result.xMeters = x;
result.yMeters = y;

result.signalDbm = round(signalStrength, 2);

result.pathLossDb = round(pathLoss, 2);

result.wallAttenuationDb = round(wallAttenuation, 2);

result.wallsCrossed = wallsCrossed;

result.walls = walls;

result.thresholdDbm = threshold;

result.coveragePercent = round(coveragePercent, 2);

%% 14. Export JSON
jsonData = jsonencode(result);

fid = fopen('wifi_coverage.json', 'w');

if fid == -1
    error('Unable to create JSON file');
end

fprintf(fid, '%s', jsonData);

fclose(fid);

%% 15. Display results
fprintf('\n--- Wi-Fi Simulation Results ---\n');

fprintf('Frequency: %.1f GHz\n', frequency/1e9);

fprintf('Router Position: (%.0f, %.0f)\n', routerX, routerY);

fprintf('Coverage: %.2f%%\n', coveragePercent);

fprintf('Total Walls: %d\n', size(walls, 1));

fprintf('Maximum Wall Attenuation: %.2f dB\n', ...
    max(wallAttenuation(:)));

disp('Simulation completed successfully.');
disp('JSON file created: wifi_coverage.json');


%% 16. Wall intersection detection function
function intersects = checkWallIntersection( ...
    xA, yA, xB, yB, ...
    xC, yC, xD, yD)

    % Router-to-target line
    rX = xB - xA;
    rY = yB - yA;

    % Wall line
    sX = xD - xC;
    sY = yD - yC;

    denominator = rX*sY - rY*sX;

    % Parallel lines do not intersect uniquely
    if abs(denominator) < 1e-10
        intersects = false;
        return;
    end

    qX = xC - xA;
    qY = yC - yA;

    t = (qX*sY - qY*sX) / denominator;
    u = (qX*rY - qY*rX) / denominator;

    % Check whether intersection lies on both segments
    intersects = ...
        (t > 1e-10 && t < 1-1e-10) && ...
        (u >= 0 && u <= 1);

end
