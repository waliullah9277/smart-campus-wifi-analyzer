clc;
clear;
close all;

% ===================================
% SMART CAMPUS WIFI SIMULATOR
% Multiple Scenario Generator
% With Building & Wall Attenuation
% Before vs After Wall Comparison
% ===================================

%% 1. CAMPUS CONFIGURATION

campusWidth = 100;
campusHeight = 100;
gridStep = 5;

%% 2. SIGNAL PARAMETERS

txPower = 20; % dBm
c = 3e8; % Speed of light (m/s)
d0 = 1; % Reference distance
n = 3; % Path loss exponent
threshold = -70; % Coverage threshold (dBm)

%% 3. FREQUENCY CONFIGURATIONS

frequenciesGHz = [2.4, 5.0];
frequencyIds = {'24', '50'};

%% 4. CAMPUS WALL CONFIGURATION

% Format:
% [x1, y1, x2, y2, attenuation_dB]

walls = [
         30, 15, 30, 85, 8;
         70, 15, 70, 85, 8;
         30, 35, 70, 35, 6;
         30, 70, 70, 70, 6
         ];

%% 5. ROUTER POSITIONS

locations = struct( ...
    'id', { ...
       'center', 'edge', 'corner', ...
       'library', 'lab', 'admin', 'cafeteria' ...
   }, ...
    'name', { ...
       'Campus Center', ...
       'Near Edge', ...
       'Near Corner', ...
       'Library Zone', ...
       'Computer Lab Zone', ...
       'Admin Zone', ...
       'Cafeteria Zone' ...
   }, ...
    'x', {50, 10, 10, 35, 75, 55, 85}, ...
    'y', {50, 50, 10, 65, 25, 85, 60} ...
);

%% 6. CREATE CAMPUS GRID

x = 0:gridStep:campusWidth;
y = 0:gridStep:campusHeight;

[X, Y] = meshgrid(x, y);

%% 7. INITIALIZE SCENARIO STORAGE

total = numel(locations) * numel(frequenciesGHz);

scenarios = cell(1, total);

index = 0;

%% 8. GENERATE ALL SCENARIOS

for i = 1:numel(locations)

    routerX = locations(i).x;
    routerY = locations(i).y;

    for j = 1:numel(frequenciesGHz)

        index = index + 1;

        frequencyGHz = frequenciesGHz(j);
        frequency = frequencyGHz * 1e9;

        % ===================================
        % DISTANCE CALCULATION
        % ===================================

        distance = sqrt( ...
            (X - routerX) .^ 2 + ...
            (Y - routerY) .^ 2 ...
        );

        distance = max(distance, d0);

        % ===================================
        % PATH LOSS CALCULATION
        % ===================================

        % Reference free-space path loss

        PL0 = 20 * log10( ...
            4 * pi * d0 * frequency / c ...
        );

        % Log-distance path loss

        pathLoss = PL0 + ...
            10 * n * log10(distance / d0);

        % ===================================
        % SIGNAL WITHOUT WALLS
        % ===================================

        signalWithoutWalls = txPower - pathLoss;

        coveredWithoutWalls = ...
            signalWithoutWalls >= threshold;

        coverageWithoutWallsPercent = ...
            100 * nnz(coveredWithoutWalls) / numel(coveredWithoutWalls);

        % ===================================
        % WALL ATTENUATION CALCULATION
        % ===================================

        wallAttenuation = zeros(size(X));

        wallsCrossed = zeros(size(X));

        for row = 1:size(X, 1)

            for col = 1:size(X, 2)

                targetX = X(row, col);
                targetY = Y(row, col);

                totalWallLoss = 0;
                crossedCount = 0;

                for w = 1:size(walls, 1)

                    x1 = walls(w, 1);
                    y1 = walls(w, 2);

                    x2 = walls(w, 3);
                    y2 = walls(w, 4);

                    attenuation = walls(w, 5);

                    intersects = checkWallIntersection( ...
                        routerX, routerY, ...
                        targetX, targetY, ...
                        x1, y1, x2, y2 ...
                    );

                    if intersects

                        totalWallLoss = ...
                            totalWallLoss + attenuation;

                        crossedCount = crossedCount + 1;

                    end

                end

                wallAttenuation(row, col) = totalWallLoss;

                wallsCrossed(row, col) = crossedCount;

            end

        end

        % ===================================
        % SIGNAL WITH WALLS
        % ===================================

        signalWithWalls = ...
            txPower - pathLoss - wallAttenuation;

        coveredWithWalls = ...
            signalWithWalls >= threshold;

        coverageWithWallsPercent = ...
            100 * nnz(coveredWithWalls) / numel(coveredWithWalls);

        % ===================================
        % WALL IMPACT COMPARISON
        % ===================================

        % Coverage reduction in percentage points

        coverageReduction = ...
            coverageWithoutWallsPercent - coverageWithWallsPercent;

        % Relative coverage reduction in percentage

        if coverageWithoutWallsPercent > 0

            relativeCoverageReduction = ...
                (coverageReduction / coverageWithoutWallsPercent) * 100;

        else

            relativeCoverageReduction = 0;

        end

        % Signal difference between two simulations

        signalDifference = ...
            signalWithoutWalls - signalWithWalls;

        % ===================================
        % WALL IMPACT STATISTICS
        % ===================================

        affectedPoints = wallAttenuation > 0;

        affectedGridPoints = nnz(affectedPoints);

        totalGridPoints = numel(wallAttenuation);

        affectedGridPercentage = ...
            100 * affectedGridPoints / totalGridPoints;

        if affectedGridPoints > 0

            affectedLosses = wallAttenuation(affectedPoints);

            averageWallAttenuation = mean(affectedLosses);

        else

            averageWallAttenuation = 0;

        end

        maximumWallAttenuation = max(wallAttenuation(:));

        totalWallCrossings = sum(wallsCrossed(:));

        maximumWallsCrossed = max(wallsCrossed(:));

        % ===================================
        % CREATE SCENARIO OBJECT
        % ===================================

        result = struct();

        % Scenario information

        result.id = sprintf('%s-%s', ...
            locations(i).id, frequencyIds{j});

        result.name = sprintf('%s - %.1f GHz', ...
            locations(i).name, frequencyGHz);

        result.project = 'Smart Campus Wi-Fi Analyzer';

        result.model = ...
            'Log-distance path loss with wall attenuation';

        % Router and signal configuration

        result.frequencyGHz = frequencyGHz;

        result.txPowerDbm = txPower;

        result.routerX = routerX;

        result.routerY = routerY;

        % Campus grid

        result.xMeters = x;

        result.yMeters = y;

        % Path loss

        result.pathLossDb = round(pathLoss, 2);

        % ===================================
        % WITHOUT WALLS DATA
        % ===================================

        result.signalWithoutWallsDbm = ...
            round(signalWithoutWalls, 2);

        result.coverageWithoutWallsPercent = ...
            round(coverageWithoutWallsPercent, 2);

        % ===================================
        % WITH WALLS DATA
        % ===================================

        result.signalDbm = round(signalWithWalls, 2);

        result.coverageWithWallsPercent = ...
            round(coverageWithWallsPercent, 2);

        % Keep existing coverage field for backward compatibility

        result.coveragePercent = ...
            round(coverageWithWallsPercent, 2);

        % ===================================
        % WALL INFORMATION
        % ===================================

        result.wallAttenuationDb = ...
            round(wallAttenuation, 2);

        result.wallsCrossed = wallsCrossed;

        result.walls = walls;

        % ===================================
        % COMPARISON DATA
        % ===================================

        result.signalDifferenceDb = ...
            round(signalDifference, 2);

        result.coverageReductionPercentagePoints = ...
            round(coverageReduction, 2);

        result.relativeCoverageReductionPercent = ...
            round(relativeCoverageReduction, 2);

        % ===================================
        % WALL IMPACT STATISTICS
        % ===================================

        result.affectedGridPoints = affectedGridPoints;

        result.totalGridPoints = totalGridPoints;

        result.affectedGridPercentage = ...
            round(affectedGridPercentage, 2);

        result.maximumWallAttenuationDb = ...
            round(maximumWallAttenuation, 2);

        result.averageWallAttenuationDb = ...
            round(averageWallAttenuation, 2);

        result.totalWallCrossings = totalWallCrossings;

        result.maximumWallsCrossed = maximumWallsCrossed;

        % ===================================
        % OTHER CONFIGURATION
        % ===================================

        result.thresholdDbm = threshold;

        % Store scenario

        scenarios{index} = result;

        % ===================================
        % DISPLAY SCENARIO RESULTS
        % ===================================

        fprintf('\n-----------------------------------\n');

        fprintf('Scenario: %s\n', result.name);

        fprintf('Router Position: (%.0f, %.0f)\n', ...
            routerX, routerY);

        fprintf('Frequency: %.1f GHz\n', frequencyGHz);

        fprintf('Without Walls Coverage: %.2f%%\n', ...
            coverageWithoutWallsPercent);

        fprintf('With Walls Coverage: %.2f%%\n', ...
            coverageWithWallsPercent);

        fprintf('Coverage Reduction: %.2f percentage points\n', ...
            coverageReduction);

        fprintf('Relative Reduction: %.2f%%\n', ...
            relativeCoverageReduction);

        fprintf('Affected Grid Points: %d / %d\n', ...
            affectedGridPoints, totalGridPoints);

        fprintf('Maximum Wall Attenuation: %.2f dB\n', ...
            maximumWallAttenuation);

        fprintf('Average Wall Attenuation: %.2f dB\n', ...
            averageWallAttenuation);

        fprintf('Total Wall Crossings: %d\n', ...
            totalWallCrossings);

        fprintf('Maximum Walls Crossed: %d\n', ...
            maximumWallsCrossed);

    end

end

%% 9. EXPORT ALL SCENARIOS AS JSON

jsonData = jsonencode(scenarios);

fid = fopen('coverage_scenarios.json', 'w');

if fid == -1

    error('Cannot create coverage_scenarios.json file');

end

fprintf(fid, '%s', jsonData);

fclose(fid);

%% 10. FINAL SUMMARY

fprintf('\n===================================\n');

fprintf('SIMULATION COMPLETED SUCCESSFULLY\n');

fprintf('===================================\n');

fprintf('Total Scenarios: %d\n', total);

fprintf('Total Router Positions: %d\n', numel(locations));

fprintf('Total Frequencies: %d\n', numel(frequenciesGHz));

fprintf('Total Campus Walls: %d\n', size(walls, 1));

disp('All wall-aware comparison simulations exported successfully!');

disp('JSON file: coverage_scenarios.json');

%% ===================================
% WALL INTERSECTION FUNCTION
% ===================================

function intersects = checkWallIntersection( ...
        rx, ry, tx, ty, ...
        x1, y1, x2, y2)

    % Router-to-target direction

    dx1 = tx - rx;
    dy1 = ty - ry;

    % Wall direction

    dx2 = x2 - x1;
    dy2 = y2 - y1;

    denominator = dx1 * dy2 - dy1 * dx2;

    % Parallel lines

    if abs(denominator) < 1e-10

        intersects = false;

        return;

    end

    dx3 = x1 - rx;
    dy3 = y1 - ry;

    t = (dx3 * dy2 - dy3 * dx2) / denominator;

    u = (dx3 * dy1 - dy3 * dx1) / denominator;

    % Intersection must be between router and target
    % and within the wall segment.

    intersects = ...
        t > 1e-10 && ...
        t < 1 -1e-10 && ...
        u >= 0 && ...
        u <= 1;

end
