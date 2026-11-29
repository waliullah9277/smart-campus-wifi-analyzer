
clc;
clear;
close all;

% ===================================
% SMART CAMPUS WIFI SIMULATOR
% Multiple Scenario Generator
% ===================================

% Campus configuration
campusWidth = 100;
campusHeight = 100;
gridStep = 5;

% Signal parameters
txPower = 20;        % dBm
c = 3e8;             % Speed of light (m/s)
d0 = 1;              % Reference distance
n = 3;               % Assumed path loss exponent
threshold = -70;     % Coverage threshold (dBm)

% Frequency configurations
frequenciesGHz = [2.4, 5.0];
frequencyIds = {'24', '50'};

% Updated router positions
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


% Campus grid
x = 0:gridStep:campusWidth;
y = 0:gridStep:campusHeight;

[X, Y] = meshgrid(x, y);

% Store simulation results
total = numel(locations) * numel(frequenciesGHz);
scenarios = cell(1, total);

index = 0;

% Generate every combination
for i = 1:numel(locations)

    routerX = locations(i).x;
    routerY = locations(i).y;

    for j = 1:numel(frequenciesGHz)

        index = index + 1;

        frequencyGHz = frequenciesGHz(j);
        frequency = frequencyGHz * 1e9;

        % Calculate distance from router
        distance = sqrt( ...
            (X - routerX).^2 + ...
            (Y - routerY).^2 ...
        );

        distance = max(distance, d0);

        % Reference free-space path loss
        PL0 = 20 * log10( ...
            4 * pi * d0 * frequency / c ...
        );

        % Log-distance path loss
        pathLoss = PL0 + ...
            10 * n * log10(distance / d0);

        % Received signal strength
        signalStrength = txPower - pathLoss;

        % Estimated coverage
        covered = signalStrength >= threshold;

        coveragePercent = ...
            100 * nnz(covered) / numel(covered);

        % Create scenario object
        result = struct();

        result.id = sprintf('%s-%s', ...
            locations(i).id, frequencyIds{j});

        result.name = sprintf('%s - %.1f GHz', ...
            locations(i).name, frequencyGHz);

        result.project = 'Smart Campus Wi-Fi Analyzer';
        result.model = 'Log-distance path loss';

        result.frequencyGHz = frequencyGHz;
        result.txPowerDbm = txPower;

        result.routerX = routerX;
        result.routerY = routerY;

        result.xMeters = x;
        result.yMeters = y;

        result.signalDbm = round(signalStrength, 2);
        result.thresholdDbm = threshold;
        result.coveragePercent = round(coveragePercent, 2);

        scenarios{index} = result;

        fprintf('%s : %.2f%% coverage\n', ...
            result.name, result.coveragePercent);

    end
end

% Export all scenarios as JSON
jsonData = jsonencode(scenarios);

fid = fopen('coverage_scenarios.json', 'w');

if fid == -1
    error('Cannot create JSON file');
end

fprintf(fid, '%s', jsonData);
fclose(fid);

fprintf('\nTotal scenarios: %d\n', total);
disp('All simulations exported successfully!');
