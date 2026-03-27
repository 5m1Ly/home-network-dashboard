"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const node_os_1 = __importDefault(require("node:os"));
const node_child_process_1 = require("node:child_process");
const networkInterfaces = node_os_1.default.networkInterfaces();
let localIP;
for (const interfaceName in networkInterfaces) {
    const interfaces = networkInterfaces[interfaceName];
    if (!interfaces)
        continue;
    for (const iface of interfaces) {
        if (iface.family === 'IPv4' && !iface.internal) {
            localIP = iface.address;
            break;
        }
    }
    if (localIP)
        break;
}
if (!localIP) {
    console.error('Could not find local IP');
    process.exit(1);
}
// List of subnets to scan
const subnets = [
    '192.168.0.0/24',
    '192.168.1.0/24',
    '192.168.2.0/24',
    '192.168.3.0/24',
    '192.168.4.0/24',
    '192.168.5.0/24',
    '192.168.6.0/24',
    '192.168.7.0/24',
    '192.168.8.0/24',
    '192.168.9.0/24',
    '192.168.10.0/24'
];
console.log(`Scanning networks: ${subnets.join(', ')}`);
// Function to discover registered devices using nmap
function scanNetwork() {
    return __awaiter(this, void 0, void 0, function* () {
        console.log(`Scanning networks: ${subnets.join(', ')}`);
        return new Promise((resolve, reject) => {
            const args = ['-sn', '-PR', '--noninteractive', '--stats-every', '1s', ...subnets];
            const child = (0, node_child_process_1.spawn)('nmap', args);
            let stdout = '';
            child.stdout.on('data', (data) => {
                stdout += data.toString();
                process.stdout.write(data); // Show progress on stdout
            });
            child.stderr.on('data', (data) => {
                process.stderr.write(data); // Show progress on stderr
            });
            child.on('close', (code) => {
                if (code !== 0) {
                    reject(new Error(`nmap exited with code ${code}`));
                    return;
                }
                const lines = stdout.split('\n');
                const list = [];
                for (const line of lines) {
                    if (line.startsWith('Nmap scan report for ')) {
                        const chunks = line.slice(21, line.length).split(' ');
                        if (chunks.length === 1) {
                            const result = chunks[0].match(/(([0-9]{1,3}\.){3}[0-9]{1,3})/);
                            if (result)
                                list.push({ name: "unknown", ip: chunks[0] });
                            else
                                list.push({ name: chunks[0], ip: "unknown" });
                        }
                        else {
                            list.push({ name: chunks[0], ip: chunks[1].slice(1, chunks[1].length - 1) });
                        }
                    }
                }
                // Print active IPs
                console.log('Registered devices found:');
                list.forEach((item) => {
                    console.log(`- ${item.name}: ${item.ip}`);
                });
                resolve();
            });
            child.on('error', (err) => {
                reject(err);
            });
        });
    });
}
scanNetwork().catch((err) => console.error('Error:', err));
