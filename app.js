/* ===== CONFIGURATION STORAGE & MANAGEMENT ===== */
        // TODO: Replace localStorage with actual database API calls
        // Future: Implement configuration versioning and rollback capability
        const systemConfig = {
            database: {},
            cameras: [],
            ai: {},
            system: {},
            
            // TODO: Create backend endpoint: POST /api/config/save
            save() {
                localStorage.setItem('caphy_config', JSON.stringify({
                    database: this.database,
                    cameras: this.cameras,
                    ai: this.ai,
                    system: this.system
                }));
                // TODO: Sync with server/database
                console.log('Configuration saved');
            },
            
            // TODO: Create backend endpoint: GET /api/config/load
            load() {
                const saved = localStorage.getItem('caphy_config');
                if (saved) {
                    const config = JSON.parse(saved);
                    this.database = config.database || {};
                    this.cameras = config.cameras || [];
                    this.ai = config.ai || {};
                    this.system = config.system || {};
                }
            }
        };

        /* ===== CAMERA MANAGEMENT ===== */
        // TODO: Create backend endpoints for camera CRUD operations
        // TODO: Implement camera health check mechanism
        // TODO: Add automatic reconnection logic for disconnected cameras
        const cameraManager = {
            cameras: [],
            
            addCamera(config) {
                // TODO: Test camera connectivity before adding
                // TODO: Validate RTSP/MJPEG stream accessibility
                const camera = {
                    id: `cam-${Date.now()}`,
                    ...config
                };
                this.cameras.push(camera);
                systemConfig.cameras.push(camera);
                
                // TODO: POST /api/cameras/add
                this.renderCameraList();
                updateCameraCount();
                return camera;
            },
            
            removeCamera(id) {
                // TODO: DELETE /api/cameras/:id
                // TODO: Stop recording if active
                // TODO: Remove related recordings from storage
                this.cameras = this.cameras.filter(c => c.id !== id);
                systemConfig.cameras = systemConfig.cameras.filter(c => c.id !== id);
                this.renderCameraList();
                updateCameraCount();
            },
            
            // TODO: Implement real-time camera status monitoring
            // TODO: Add reconnection attempts with exponential backoff
            async checkCameraStatus(cameraId) {
                // TODO: Create backend endpoint: GET /api/cameras/:id/status
                console.log(`Checking camera ${cameraId} status`);
                return true; // TODO: Implement actual status check
            },
            
            // TODO: Test camera stream connectivity
            // TODO: Support various stream formats and codecs
            async testCamera(url, username, password) {
                // TODO: Create backend endpoint: POST /api/cameras/test
                console.log('Testing camera connection...');
                return true; // TODO: Implement actual test
            },
            
            renderCameraList() {
                const cameraList = document.getElementById('cameraList');
                if (this.cameras.length === 0) {
                    cameraList.innerHTML = '<p style="color: #888; padding: 20px;">No cameras configured yet</p>';
                    return;
                }
                
                cameraList.innerHTML = this.cameras.map(cam => `
                    <div class="camera-item">
                        <div class="camera-info">
                            <div class="camera-info-label">Name:</div>
                            <div class="camera-info-value">${cam.name}</div>
                            <div class="camera-info-label" style="margin-top: 8px;">Type:</div>
                            <div class="camera-info-value">${cam.type}</div>
                            <div class="camera-info-label" style="margin-top: 8px;">URL:</div>
                            <div class="camera-info-value" style="font-size: 11px; word-break: break-all;">${cam.url}</div>
                        </div>
                        <button class="btn-delete" onclick="deleteCameraConfig('${cam.id}')">Remove</button>
                    </div>
                `).join('');
            }
        };

        /* ===== UI FUNCTIONS ===== */
        function toggleSettings() {
            const modal = document.getElementById('settingsModal');
            modal.classList.toggle('active');
        }

        function updateDatabaseFields() {
            const dbType = document.getElementById('dbType').value;
            const dbPort = document.getElementById('dbPort');
            
            // TODO: Auto-populate default ports based on database type
            // TODO: Add database-specific validation rules
            const ports = {
                mysql: 3306,
                postgres: 5432,
                mongodb: 27017,
                sqlite: null
            };
            
            if (ports[dbType]) {
                dbPort.value = ports[dbType];
            }
        }

        function addCamera() {
            const name = document.getElementById('cameraName').value;
            const type = document.getElementById('cameraType').value;
            const url = document.getElementById('cameraUrl').value;
            const user = document.getElementById('cameraUser').value;
            const pass = document.getElementById('cameraPassword').value;
            
            // TODO: Add comprehensive input validation
            if (!name || !url) {
                alert('Please fill in camera name and URL');
                return;
            }
            
            cameraManager.addCamera({
                name,
                type,
                url,
                user,
                password: pass
            });
            
            // Clear form
            document.getElementById('cameraName').value = '';
            document.getElementById('cameraUrl').value = '';
            document.getElementById('cameraUser').value = '';
            document.getElementById('cameraPassword').value = '';
        }

        function deleteCameraConfig(id) {
            if (confirm('Delete this camera configuration?')) {
                cameraManager.removeCamera(id);
            }
        }

        function saveConfiguration() {
            // TODO: Validate all required fields
            // TODO: Test database connectivity before saving
            // TODO: Implement configuration backup before overwriting
            
            systemConfig.database = {
                type: document.getElementById('dbType').value,
                name: document.getElementById('dbName').value,
                host: document.getElementById('dbHost').value,
                port: document.getElementById('dbPort').value,
                user: document.getElementById('dbUser').value,
                // TODO: Encrypt password with secure key management
                password: document.getElementById('dbPassword').value
            };
            
            systemConfig.ai = {
                provider: document.getElementById('aiProvider').value,
                model: document.getElementById('detectionModel').value,
                endpoint: document.getElementById('aiEndpoint').value,
                threshold: document.getElementById('aiThreshold').value,
                mode: document.getElementById('processingMode').value
            };
            
            systemConfig.system = {
                name: document.getElementById('systemName').value,
                storage: document.getElementById('storagePath').value,
                maxStorage: document.getElementById('maxStorage').value,
                retention: document.getElementById('retentionDays').value,
                alertEmail: document.getElementById('alertEmail').value,
                notes: document.getElementById('systemNotes').value
            };
            
            systemConfig.save();
            alert('Configuration saved successfully!');
            
            // TODO: Restart required services/processes
            // TODO: Validate configuration after save
            // TODO: Send configuration change log to audit system
        }

        function updateCameraCount() {
            document.getElementById('camera-count').textContent = cameraManager.cameras.length;
            updateSystemStatus();
        }

        function updateSystemStatus() {
            const statusDot = document.getElementById('system-status');
            const statusText = document.getElementById('status-text');
            
            // TODO: Implement comprehensive system health check
            // TODO: Monitor database connectivity, camera status, AI service health
            if (cameraManager.cameras.length > 0) {
                statusDot.classList.remove('offline');
                statusText.textContent = 'Online';
            } else {
                statusDot.classList.add('offline');
                statusText.textContent = 'No Cameras';
            }
        }

        /* ===== DRAG AND DROP ===== */
        let draggedItem = null;
        const dashboard = document.getElementById('dashboard');
        const widgetItems = document.querySelectorAll('.widget-item');

        widgetItems.forEach(item => {
            item.addEventListener('dragstart', (e) => {
                draggedItem = item;
                e.dataTransfer.effectAllowed = 'copy';
                e.dataTransfer.setData('text/plain', item.dataset.widgetType);
            });
        });

        dashboard.addEventListener('dragover', (e) => {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'copy';
        });

        dashboard.addEventListener('drop', (e) => {
            e.preventDefault();
            // TODO: Check if cameras are configured before creating widgets
            if (cameraManager.cameras.length === 0) {
                alert('Please configure cameras in System Configuration first');
                return;
            }
            const widgetType = e.dataTransfer.getData('text/plain');
            createWidget(widgetType);
        });

        /* ===== WIDGET CREATION ===== */
        function createWidget(type) {
            const emptyState = dashboard.querySelector('.empty-state');
            if (emptyState) emptyState.remove();

            const widget = document.createElement('div');
            const widgetId = `widget-${Date.now()}`;
            widget.id = widgetId;
            widget.className = 'widget';
            widget.draggable = true;

            const widgetContent = getWidgetContent(type);
            widget.innerHTML = widgetContent;

            makeWidgetDraggable(widget);

            const closeBtn = widget.querySelector('.widget-close');
            closeBtn.addEventListener('click', () => {
                widget.remove();
                if (dashboard.children.length === 0) {
                    showEmptyState();
                }
            });

            dashboard.appendChild(widget);
        }

        /* ===== WIDGET TEMPLATES ===== */
        function getWidgetContent(type) {
            const templates = {
                camera: `
                    <div class="widget-header">
                        <div class="widget-title">CAMERA FEED</div>
                        <button class="widget-close">×</button>
                    </div>
                    <div class="camera-feed">
                        <div class="camera-feed-content">
                            <!-- TODO: Integrate with camera stream URL -->
                            <!-- TODO: Support HLS/DASH streaming protocols -->
                            <!-- TODO: Add audio support if camera provides it -->
                            <!-- TODO: Implement hardware acceleration for decoding -->
                            <div style="padding: 20px;">
                                <div style="margin-bottom: 10px; color: #00cc00; font-size: 16px; font-weight: 600;">Camera Stream</div>
                                <div style="color: #888; font-size: 13px;">Waiting for stream...</div>
                            </div>
                        </div>
                    </div>
                    <div style="margin-top: 15px; display: flex; gap: 10px;">
                        <button onclick="recordCamera(this)" style="flex: 1; padding: 8px; background: #00cc00; border: none; color: #1f1f15; border-radius: 3px; cursor: pointer; font-weight: 600; font-size: 13px;">
                            Start Recording
                        </button>
                        <button style="flex: 1; padding: 8px; background: #666; border: none; color: #fff; border-radius: 3px; cursor: pointer; font-weight: 600; font-size: 13px;">
                            Settings
                        </button>
                    </div>
                `,
                
                status: `
                    <div class="widget-header">
                        <div class="widget-title">SYSTEM STATUS</div>
                        <button class="widget-close">×</button>
                    </div>
                    <div class="status-list">
                        <!-- TODO: Connect to real-time system monitoring API -->
                        <!-- TODO: Implement system health metrics (CPU, memory, disk, network) -->
                        <!-- TODO: Add alert thresholds for each metric -->
                        <div class="status-item">
                            <span class="status-label">Overall System</span>
                            <span class="status-value">ONLINE</span>
                        </div>
                        <div class="status-item">
                            <span class="status-label">Active Cameras</span>
                            <span class="status-value">${cameraManager.cameras.length}</span>
                        </div>
                        <div class="status-item">
                            <span class="status-label">Storage Status</span>
                            <span class="status-value">HEALTHY</span>
                        </div>
                        <div class="status-item">
                            <span class="status-label">Database</span>
                            <span class="status-value">CONNECTED</span>
                        </div>
                        <div class="status-item">
                            <span class="status-label">AI Service</span>
                            <span class="status-value">READY</span>
                        </div>
                    </div>
                `,
                
                records: `
                    <div class="widget-header">
                        <div class="widget-title">RECORDING HISTORY</div>
                        <button class="widget-close">×</button>
                    </div>
                    <div class="records-container" id="records-${Date.now()}">
                        <!-- TODO: Fetch recording history from database -->
                        <!-- TODO: Implement pagination for large record sets -->
                        <!-- TODO: Add filtering by date, camera, event type -->
                        <!-- TODO: Support direct playback of recorded videos -->
                        ${cameraManager.cameras.length === 0 ? `
                            <div class="no-cameras-message">
                                No cameras configured.<br>
                                Add cameras in System Configuration first.
                            </div>
                        ` : `
                            <div class="record-item">
                                <span class="record-time">14:32:15</span>
                                <span class="record-type">Motion Detected - ${cameraManager.cameras[0].name}</span>
                                <button class="record-action">View</button>
                            </div>
                            <div class="record-item">
                                <span class="record-time">14:15:42</span>
                                <span class="record-type">Recording Started</span>
                                <button class="record-action">View</button>
                            </div>
                            <div class="record-item">
                                <span class="record-time">13:58:10</span>
                                <span class="record-type">Person Detected - ${cameraManager.cameras[0].name}</span>
                                <button class="record-action">View</button>
                            </div>
                        `}
                    </div>
                `,
                
                'camera-status': `
                    <div class="widget-header">
                        <div class="widget-title">CAMERA STATUS</div>
                        <button class="widget-close">×</button>
                    </div>
                    <div class="status-list">
                        <!-- TODO: Real-time camera health monitoring -->
                        <!-- TODO: Display connection quality metrics (latency, bandwidth) -->
                        <!-- TODO: Alert on camera disconnection or low signal -->
                        <!-- TODO: Support camera reboot and diagnostics -->
                        ${cameraManager.cameras.length === 0 ? `
                            <div class="no-cameras-message">
                                No cameras connected.<br>
                                Configure cameras in System Configuration.
                            </div>
                        ` : cameraManager.cameras.map((cam, idx) => `
                            <div class="status-item">
                                <span class="status-label">${cam.name}</span>
                                <span class="status-value">ONLINE</span>
                            </div>
                        `).join('')}
                    </div>
                `,
                
                motion: `
                    <div class="widget-header">
                        <div class="widget-title">MOTION DETECTION</div>
                        <button class="widget-close">×</button>
                    </div>
                    <div class="status-list">
                        <!-- TODO: Connect to motion detection API/AI service -->
                        <!-- TODO: Real-time motion alerts from multiple cameras -->
                        <!-- TODO: Heat map visualization of motion areas -->
                        <!-- TODO: Machine learning for false positive reduction -->
                        ${cameraManager.cameras.length === 0 ? `
                            <div class="no-cameras-message">
                                No cameras configured for motion detection.<br>
                                Set up cameras in System Configuration.
                            </div>
                        ` : cameraManager.cameras.map(cam => `
                            <div class="status-item">
                                <span class="status-label">${cam.name}</span>
                                <span class="status-value">NO MOTION</span>
                            </div>
                        `).join('')}
                    </div>
                `,
                
                alerts: `
                    <div class="widget-header">
                        <div class="widget-title">SYSTEM ALERTS</div>
                        <button class="widget-close">×</button>
                    </div>
                    <div class="records-container">
                        <!-- TODO: Real-time alert streaming via WebSocket -->
                        <!-- TODO: Alert severity levels and color coding -->
                        <!-- TODO: Alert acknowledgment and escalation workflow -->
                        <!-- TODO: Integration with notification channels (email, SMS, Slack) -->
                        ${cameraManager.cameras.length === 0 ? `
                            <div class="no-cameras-message">
                                System ready but no cameras active.<br>
                                Alerts will appear when cameras are online.
                            </div>
                        ` : `
                            <div class="record-item">
                                <span class="record-time">14:35:22</span>
                                <span class="record-type" style="color: #ff8800;">Perimeter Alert</span>
                                <button class="record-action" style="background: #ff6600;">Acknowledge</button>
                            </div>
                        `}
                    </div>
                `
            };
            return templates[type] || templates.camera;
        }

        function makeWidgetDraggable(widget) {
            widget.addEventListener('dragstart', (e) => {
                widget.classList.add('dragging');
            });

            widget.addEventListener('dragend', () => {
                widget.classList.remove('dragging');
            });
        }

        function recordCamera(button) {
            if (button.textContent.includes('Start')) {
                button.textContent = 'Stop Recording';
                button.style.background = '#ff4444';
                // TODO: Call backend API: POST /api/camera/:id/record/start
                console.log('Recording started');
            } else {
                button.textContent = 'Start Recording';
                button.style.background = '#00cc00';
                // TODO: Call backend API: POST /api/camera/:id/record/stop
                console.log('Recording stopped');
            }
        }

        function showEmptyState() {
            dashboard.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-text">
                        Drag widgets from the left panel to start monitoring<br>
                        Configure cameras and database in System Configuration first
                    </div>
                </div>
            `;
        }

        /* ===== INITIALIZATION ===== */
        window.addEventListener('load', () => {
            systemConfig.load();
            cameraManager.cameras = systemConfig.cameras || [];
            cameraManager.renderCameraList();
            updateCameraCount();
        });