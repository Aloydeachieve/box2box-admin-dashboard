'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronDown, X, Check } from 'lucide-react';
import { Box2BoxPulsingBadge } from '@/components/common/Box2BoxPulsingBadge';

export interface TriggerFormData {
  triggerType: string;
  metric: string;
  condition: string;
  threshold: string;
  thresholdType?: string;
  timeValue: string;
  timeWindow: string;
  scope: string;
  scopeRadiusDistance?: string;
  autoEvent: string[];
}

interface TriggerFormProps {
  mode: 'create' | 'edit';
  initialData?: TriggerFormData;
  isLightMode?: boolean;
}

const TRIGGER_TYPE_OPTIONS = ['Report', 'Rating', 'Transaction', 'Box access', 'Battery', 'Location'];
const METRIC_OPTIONS = ['Theft', 'Parcel Mishandling', 'Cleanliness', 'Failed Withdrawal', 'Failed Deposit', 'Failed Transfer'];
const CONDITION_OPTIONS = ['Equal to', 'Greater than', 'Less than', 'Less than or equal'];
const THRESHOLD_TYPE_OPTIONS = ['Fixed amount', 'Percentage'];
const TIME_WINDOW_OPTIONS = ['Minutes', 'Hours', 'Days', 'Weeks', 'Months'];
const SCOPE_OPTIONS = ['Per box', 'Per user', 'Radius'];
const AUTO_EVENT_OPTIONS = ['Suspend user', 'Flag box', 'Disable box', 'Make unavailable', 'Freeze wallet'];

export const TriggerForm: React.FC<TriggerFormProps> = ({
  mode,
  initialData = {
    triggerType: '',
    metric: '',
    condition: '',
    threshold: '',
    thresholdType: '',
    timeValue: '',
    timeWindow: '',
    scope: '',
    scopeRadiusDistance: '1',
    autoEvent: [],
  },
  isLightMode = false,
}) => {
  const router = useRouter();

  const [formData, setFormData] = useState<TriggerFormData>(initialData);

  // Dropdown open state
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);

  // Temporary selection state for multi-select dropdowns (Scope & Auto-Event)
  const [tempScope, setTempScope] = useState<string>(formData.scope);
  const [tempRadiusDistance, setTempRadiusDistance] = useState<string>(formData.scopeRadiusDistance || '1');
  const [tempAutoEvents, setTempAutoEvents] = useState<string[]>(formData.autoEvent);

  // Focus states for text/number inputs
  const [thresholdFocused, setThresholdFocused] = useState(false);
  const [timeValueFocused, setTimeValueFocused] = useState(false);

  const borderColor = isLightMode ? '#E5E7EB' : 'rgba(255, 255, 255, 0.08)';
  const textColor = isLightMode ? '#111827' : '#FFFFFF';
  const subtextColor = isLightMode ? '#6B7280' : '#8E8E93';
  const inputBg = isLightMode ? '#FFFFFF' : '#141416';
  const cardBg = isLightMode ? '#FFFFFF' : 'transparent';
  const dropdownBg = isLightMode ? '#FFFFFF' : '#18181B';
  const yellowColor = '#F5C842';

  // Validation
  const isValid =
    formData.triggerType.trim().length > 0 &&
    formData.metric.trim().length > 0 &&
    formData.condition.trim().length > 0 &&
    formData.threshold.trim().length > 0 &&
    formData.timeValue.trim().length > 0 &&
    formData.timeWindow.trim().length > 0 &&
    formData.scope.trim().length > 0 &&
    formData.autoEvent.length > 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid && mode === 'create') return;
    router.push('/fraud-alert/configuration');
  };

  const isThresholdFloating = thresholdFocused || formData.threshold.length > 0;
  const isTimeValueFloating = timeValueFocused || formData.timeValue.length > 0;

  // Render individual fields as helper functions
  const renderTriggerTypeField = () => (
    <div style={{ position: 'relative' }}>
      <div
        onClick={(e) => {
          e.stopPropagation();
          setOpenDropdown(openDropdown === 'triggerType' ? null : 'triggerType');
        }}
        style={{
          height: '54px',
          backgroundColor: inputBg,
          border: `1px solid ${openDropdown === 'triggerType' ? yellowColor : borderColor}`,
          borderRadius: '8px',
          padding: '6px 14px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          cursor: 'pointer',
          userSelect: 'none',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          {formData.triggerType ? (
            <>
              <span style={{ fontSize: '11px', color: subtextColor, lineHeight: 1.1 }}>
                Trigger type
              </span>
              <span style={{ fontSize: '13.5px', fontWeight: 600, color: textColor, marginTop: '2px' }}>
                {formData.triggerType}
              </span>
            </>
          ) : (
            <span style={{ fontSize: '13px', color: subtextColor }}>Trigger type</span>
          )}
        </div>
        <ChevronDown size={16} color={subtextColor} />
      </div>

      {openDropdown === 'triggerType' && (
        <div
          onClick={(e) => e.stopPropagation()}
          style={{
            position: 'absolute',
            top: '100%',
            left: 0,
            width: '100%',
            marginTop: '6px',
            backgroundColor: dropdownBg,
            border: `1px solid ${borderColor}`,
            borderRadius: '12px',
            padding: '16px',
            zIndex: 60,
            boxShadow: '0 12px 30px rgba(0, 0, 0, 0.6)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
            <span style={{ fontSize: '14px', fontWeight: 700, color: textColor }}>Trigger type</span>
            <button
              type="button"
              onClick={() => setOpenDropdown(null)}
              style={{ background: 'none', border: 'none', color: subtextColor, cursor: 'pointer', padding: 0 }}
            >
              <X size={14} />
            </button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {TRIGGER_TYPE_OPTIONS.map((opt) => {
              const isSelected = formData.triggerType === opt;
              return (
                <div
                  key={opt}
                  onClick={() => {
                    setFormData((prev) => ({ ...prev, triggerType: opt }));
                    setOpenDropdown(null);
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '8px 4px',
                    cursor: 'pointer',
                  }}
                >
                  <span style={{ fontSize: '13px', color: textColor, fontWeight: isSelected ? 600 : 400 }}>
                    {opt}
                  </span>
                  <div
                    style={{
                      width: '16px',
                      height: '16px',
                      borderRadius: '50%',
                      border: isSelected ? `2px solid ${yellowColor}` : `1px solid ${subtextColor}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {isSelected && (
                      <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: yellowColor }} />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );

  const renderMetricField = () => (
    <div style={{ position: 'relative' }}>
      <div
        onClick={(e) => {
          e.stopPropagation();
          setOpenDropdown(openDropdown === 'metric' ? null : 'metric');
        }}
        style={{
          height: '54px',
          backgroundColor: inputBg,
          border: `1px solid ${openDropdown === 'metric' ? yellowColor : borderColor}`,
          borderRadius: '8px',
          padding: '6px 14px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          cursor: 'pointer',
          userSelect: 'none',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          {formData.metric ? (
            <>
              <span style={{ fontSize: '11px', color: subtextColor, lineHeight: 1.1 }}>
                Metric
              </span>
              <span style={{ fontSize: '13.5px', fontWeight: 600, color: textColor, marginTop: '2px' }}>
                {formData.metric}
              </span>
            </>
          ) : (
            <span style={{ fontSize: '13px', color: subtextColor }}>Metric</span>
          )}
        </div>
        <ChevronDown size={16} color={subtextColor} />
      </div>

      {openDropdown === 'metric' && (
        <div
          onClick={(e) => e.stopPropagation()}
          style={{
            position: 'absolute',
            top: '100%',
            left: 0,
            width: '100%',
            marginTop: '6px',
            backgroundColor: dropdownBg,
            border: `1px solid ${borderColor}`,
            borderRadius: '12px',
            padding: '16px',
            zIndex: 60,
            boxShadow: '0 12px 30px rgba(0, 0, 0, 0.6)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
            <span style={{ fontSize: '14px', fontWeight: 700, color: textColor }}>Metric</span>
            <button
              type="button"
              onClick={() => setOpenDropdown(null)}
              style={{ background: 'none', border: 'none', color: subtextColor, cursor: 'pointer', padding: 0 }}
            >
              <X size={14} />
            </button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {METRIC_OPTIONS.map((opt) => {
              const isSelected = formData.metric === opt;
              return (
                <div
                  key={opt}
                  onClick={() => {
                    setFormData((prev) => ({ ...prev, metric: opt }));
                    setOpenDropdown(null);
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '8px 4px',
                    cursor: 'pointer',
                  }}
                >
                  <span style={{ fontSize: '13px', color: textColor, fontWeight: isSelected ? 600 : 400 }}>
                    {opt}
                  </span>
                  <div
                    style={{
                      width: '16px',
                      height: '16px',
                      borderRadius: '50%',
                      border: isSelected ? `2px solid ${yellowColor}` : `1px solid ${subtextColor}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {isSelected && (
                      <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: yellowColor }} />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );

  const renderConditionField = () => (
    <div style={{ position: 'relative' }}>
      <div
        onClick={(e) => {
          e.stopPropagation();
          setOpenDropdown(openDropdown === 'condition' ? null : 'condition');
        }}
        style={{
          height: '54px',
          backgroundColor: inputBg,
          border: `1px solid ${openDropdown === 'condition' ? yellowColor : borderColor}`,
          borderRadius: '8px',
          padding: '6px 14px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          cursor: 'pointer',
          userSelect: 'none',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          {formData.condition ? (
            <>
              <span style={{ fontSize: '11px', color: subtextColor, lineHeight: 1.1 }}>
                Condition
              </span>
              <span style={{ fontSize: '13.5px', fontWeight: 600, color: textColor, marginTop: '2px' }}>
                {formData.condition}
              </span>
            </>
          ) : (
            <span style={{ fontSize: '13px', color: subtextColor }}>Condition</span>
          )}
        </div>
        <ChevronDown size={16} color={subtextColor} />
      </div>

      {openDropdown === 'condition' && (
        <div
          onClick={(e) => e.stopPropagation()}
          style={{
            position: 'absolute',
            top: '100%',
            left: 0,
            width: '100%',
            marginTop: '6px',
            backgroundColor: dropdownBg,
            border: `1px solid ${borderColor}`,
            borderRadius: '12px',
            padding: '16px',
            zIndex: 60,
            boxShadow: '0 12px 30px rgba(0, 0, 0, 0.6)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
            <span style={{ fontSize: '14px', fontWeight: 700, color: textColor }}>Condition</span>
            <button
              type="button"
              onClick={() => setOpenDropdown(null)}
              style={{ background: 'none', border: 'none', color: subtextColor, cursor: 'pointer', padding: 0 }}
            >
              <X size={14} />
            </button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {CONDITION_OPTIONS.map((opt) => {
              const isSelected = formData.condition === opt;
              return (
                <div
                  key={opt}
                  onClick={() => {
                    setFormData((prev) => ({ ...prev, condition: opt }));
                    setOpenDropdown(null);
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '8px 4px',
                    cursor: 'pointer',
                  }}
                >
                  <span style={{ fontSize: '13px', color: textColor, fontWeight: isSelected ? 600 : 400 }}>
                    {opt}
                  </span>
                  <div
                    style={{
                      width: '16px',
                      height: '16px',
                      borderRadius: '50%',
                      border: isSelected ? `2px solid ${yellowColor}` : `1px solid ${subtextColor}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {isSelected && (
                      <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: yellowColor }} />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );

  const renderThresholdField = () => (
    <div
      style={{
        height: '54px',
        backgroundColor: inputBg,
        border: `1px solid ${thresholdFocused ? yellowColor : borderColor}`,
        borderRadius: '8px',
        padding: '6px 14px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        boxSizing: 'border-box',
      }}
    >
      {isThresholdFloating && (
        <label style={{ fontSize: '11px', color: subtextColor, lineHeight: 1.1 }}>
          Threshold
        </label>
      )}
      <input
        type="text"
        placeholder={isThresholdFloating ? '' : 'Threshold'}
        value={formData.threshold}
        onChange={(e) => setFormData((prev) => ({ ...prev, threshold: e.target.value }))}
        onFocus={() => setThresholdFocused(true)}
        onBlur={() => setThresholdFocused(false)}
        style={{
          background: 'transparent',
          border: 'none',
          outline: 'none',
          color: textColor,
          fontSize: '13.5px',
          fontWeight: 600,
          width: '100%',
          padding: 0,
          marginTop: isThresholdFloating ? '2px' : 0,
        }}
      />
    </div>
  );

  const renderThresholdTypeField = () => (
    <div style={{ position: 'relative' }}>
      <div
        onClick={(e) => {
          e.stopPropagation();
          setOpenDropdown(openDropdown === 'thresholdType' ? null : 'thresholdType');
        }}
        style={{
          height: '54px',
          backgroundColor: inputBg,
          border: `1px solid ${openDropdown === 'thresholdType' ? yellowColor : borderColor}`,
          borderRadius: '8px',
          padding: '6px 14px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          cursor: 'pointer',
          userSelect: 'none',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          {formData.thresholdType ? (
            <>
              <span style={{ fontSize: '11px', color: subtextColor, lineHeight: 1.1 }}>
                Threshold type
              </span>
              <span style={{ fontSize: '13.5px', fontWeight: 600, color: textColor, marginTop: '2px' }}>
                {formData.thresholdType}
              </span>
            </>
          ) : (
            <span style={{ fontSize: '13px', color: subtextColor }}>Threshold type</span>
          )}
        </div>
        <ChevronDown size={16} color={subtextColor} />
      </div>

      {openDropdown === 'thresholdType' && (
        <div
          onClick={(e) => e.stopPropagation()}
          style={{
            position: 'absolute',
            top: '100%',
            left: 0,
            width: '100%',
            marginTop: '6px',
            backgroundColor: dropdownBg,
            border: `1px solid ${borderColor}`,
            borderRadius: '12px',
            padding: '16px',
            zIndex: 60,
            boxShadow: '0 12px 30px rgba(0, 0, 0, 0.6)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
            <span style={{ fontSize: '14px', fontWeight: 700, color: textColor }}>Threshold type</span>
            <button
              type="button"
              onClick={() => setOpenDropdown(null)}
              style={{ background: 'none', border: 'none', color: subtextColor, cursor: 'pointer', padding: 0 }}
            >
              <X size={14} />
            </button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {THRESHOLD_TYPE_OPTIONS.map((opt) => {
              const isSelected = formData.thresholdType === opt;
              return (
                <div
                  key={opt}
                  onClick={() => {
                    setFormData((prev) => ({ ...prev, thresholdType: opt }));
                    setOpenDropdown(null);
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '8px 4px',
                    cursor: 'pointer',
                  }}
                >
                  <span style={{ fontSize: '13px', color: textColor, fontWeight: isSelected ? 600 : 400 }}>
                    {opt}
                  </span>
                  <div
                    style={{
                      width: '16px',
                      height: '16px',
                      borderRadius: '50%',
                      border: isSelected ? `2px solid ${yellowColor}` : `1px solid ${subtextColor}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {isSelected && (
                      <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: yellowColor }} />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );

  const renderTimeValueField = () => (
    <div
      style={{
        height: '54px',
        backgroundColor: inputBg,
        border: `1px solid ${timeValueFocused ? yellowColor : borderColor}`,
        borderRadius: '8px',
        padding: '6px 14px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        boxSizing: 'border-box',
      }}
    >
      {isTimeValueFloating && (
        <label style={{ fontSize: '11px', color: subtextColor, lineHeight: 1.1 }}>
          Time value
        </label>
      )}
      <input
        type="text"
        placeholder={isTimeValueFloating ? '' : 'Time value'}
        value={formData.timeValue}
        onChange={(e) => setFormData((prev) => ({ ...prev, timeValue: e.target.value }))}
        onFocus={() => setTimeValueFocused(true)}
        onBlur={() => setTimeValueFocused(false)}
        style={{
          background: 'transparent',
          border: 'none',
          outline: 'none',
          color: textColor,
          fontSize: '13.5px',
          fontWeight: 600,
          width: '100%',
          padding: 0,
          marginTop: isTimeValueFloating ? '2px' : 0,
        }}
      />
    </div>
  );

  const renderTimeWindowField = () => (
    <div style={{ position: 'relative' }}>
      <div
        onClick={(e) => {
          e.stopPropagation();
          setOpenDropdown(openDropdown === 'timeWindow' ? null : 'timeWindow');
        }}
        style={{
          height: '54px',
          backgroundColor: inputBg,
          border: `1px solid ${openDropdown === 'timeWindow' ? yellowColor : borderColor}`,
          borderRadius: '8px',
          padding: '6px 14px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          cursor: 'pointer',
          userSelect: 'none',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          {formData.timeWindow ? (
            <>
              <span style={{ fontSize: '11px', color: subtextColor, lineHeight: 1.1 }}>
                Time window
              </span>
              <span style={{ fontSize: '13.5px', fontWeight: 600, color: textColor, marginTop: '2px' }}>
                {formData.timeWindow}
              </span>
            </>
          ) : (
            <span style={{ fontSize: '13px', color: subtextColor }}>Time window</span>
          )}
        </div>
        <ChevronDown size={16} color={subtextColor} />
      </div>

      {openDropdown === 'timeWindow' && (
        <div
          onClick={(e) => e.stopPropagation()}
          style={{
            position: 'absolute',
            top: '100%',
            left: 0,
            width: '100%',
            marginTop: '6px',
            backgroundColor: dropdownBg,
            border: `1px solid ${borderColor}`,
            borderRadius: '12px',
            padding: '16px',
            zIndex: 60,
            boxShadow: '0 12px 30px rgba(0, 0, 0, 0.6)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
            <span style={{ fontSize: '14px', fontWeight: 700, color: textColor }}>Time window</span>
            <button
              type="button"
              onClick={() => setOpenDropdown(null)}
              style={{ background: 'none', border: 'none', color: subtextColor, cursor: 'pointer', padding: 0 }}
            >
              <X size={14} />
            </button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {TIME_WINDOW_OPTIONS.map((opt) => {
              const isSelected = formData.timeWindow === opt;
              return (
                <div
                  key={opt}
                  onClick={() => {
                    setFormData((prev) => ({ ...prev, timeWindow: opt }));
                    setOpenDropdown(null);
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '8px 4px',
                    cursor: 'pointer',
                  }}
                >
                  <span style={{ fontSize: '13px', color: textColor, fontWeight: isSelected ? 600 : 400 }}>
                    {opt}
                  </span>
                  <div
                    style={{
                      width: '16px',
                      height: '16px',
                      borderRadius: '50%',
                      border: isSelected ? `2px solid ${yellowColor}` : `1px solid ${subtextColor}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {isSelected && (
                      <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: yellowColor }} />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );

  const renderScopeField = () => (
    <div style={{ position: 'relative' }}>
      <div
        onClick={(e) => {
          e.stopPropagation();
          setTempScope(formData.scope);
          setTempRadiusDistance(formData.scopeRadiusDistance || '1');
          setOpenDropdown(openDropdown === 'scope' ? null : 'scope');
        }}
        style={{
          height: '54px',
          backgroundColor: inputBg,
          border: `1px solid ${openDropdown === 'scope' ? yellowColor : borderColor}`,
          borderRadius: '8px',
          padding: '6px 14px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          cursor: 'pointer',
          userSelect: 'none',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          {formData.scope ? (
            <>
              <span style={{ fontSize: '11px', color: subtextColor, lineHeight: 1.1 }}>
                Scope
              </span>
              <span style={{ fontSize: '13.5px', fontWeight: 600, color: textColor, marginTop: '2px' }}>
                {formData.scope}
              </span>
            </>
          ) : (
            <span style={{ fontSize: '13px', color: subtextColor }}>Scope</span>
          )}
        </div>
        <ChevronDown size={16} color={subtextColor} />
      </div>

      {openDropdown === 'scope' && (
        <div
          onClick={(e) => e.stopPropagation()}
          style={{
            position: 'absolute',
            top: '100%',
            left: 0,
            width: '100%',
            marginTop: '6px',
            backgroundColor: dropdownBg,
            border: `1px solid ${borderColor}`,
            borderRadius: '12px',
            padding: '16px',
            zIndex: 60,
            boxShadow: '0 12px 30px rgba(0, 0, 0, 0.6)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
            <span style={{ fontSize: '14px', fontWeight: 700, color: textColor }}>Scope</span>
            <button
              type="button"
              onClick={() => setOpenDropdown(null)}
              style={{ background: 'none', border: 'none', color: subtextColor, cursor: 'pointer', padding: 0 }}
            >
              <X size={14} />
            </button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {SCOPE_OPTIONS.map((opt) => {
              const isChecked = tempScope === opt;
              return (
                <div key={opt}>
                  <div
                    onClick={() => setTempScope(opt)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '6px 4px',
                      cursor: 'pointer',
                    }}
                  >
                    <span style={{ fontSize: '13px', color: textColor, fontWeight: isChecked ? 600 : 400 }}>
                      {opt}
                    </span>
                    <div
                      style={{
                        width: '16px',
                        height: '16px',
                        borderRadius: '4px',
                        border: isChecked ? `1px solid ${yellowColor}` : `1px solid ${subtextColor}`,
                        backgroundColor: isChecked ? yellowColor : 'transparent',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {isChecked && <Check size={11} color="#000000" strokeWidth={3} />}
                    </div>
                  </div>

                  {opt === 'Radius' && tempScope === 'Radius' && (
                    <div
                      style={{
                        margin: '6px 0 10px 0',
                        padding: '10px',
                        backgroundColor: isLightMode ? '#F3F4F6' : '#101012',
                        borderRadius: '8px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '6px',
                      }}
                    >
                      <span style={{ fontSize: '11px', color: subtextColor }}>Distance (KM)</span>
                      <input
                        type="number"
                        value={tempRadiusDistance}
                        onChange={(e) => setTempRadiusDistance(e.target.value)}
                        placeholder="1"
                        style={{
                          height: '32px',
                          backgroundColor: inputBg,
                          border: `1px solid ${borderColor}`,
                          borderRadius: '6px',
                          padding: '0 8px',
                          color: textColor,
                          fontSize: '12px',
                          outline: 'none',
                        }}
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div style={{ display: 'flex', gap: '8px', marginTop: '14px', paddingTop: '10px', borderTop: `1px solid ${borderColor}` }}>
            <button
              type="button"
              onClick={() => setOpenDropdown(null)}
              style={{
                flex: 1,
                height: '34px',
                backgroundColor: isLightMode ? '#F3F4F6' : '#1C1C1E',
                color: textColor,
                border: `1px solid ${borderColor}`,
                borderRadius: '6px',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Discard
            </button>
            <button
              type="button"
              onClick={() => {
                setFormData((prev) => ({
                  ...prev,
                  scope: tempScope,
                  scopeRadiusDistance: tempRadiusDistance,
                }));
                setOpenDropdown(null);
              }}
              style={{
                flex: 1,
                height: '34px',
                backgroundColor: yellowColor,
                color: '#000000',
                border: 'none',
                borderRadius: '6px',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '4px',
              }}
            >
              <span>Save</span>
              <Box2BoxPulsingBadge size={12} inverted={false} />
            </button>
          </div>
        </div>
      )}
    </div>
  );

  const renderAutoEventField = () => (
    <div style={{ position: 'relative' }}>
      <div
        onClick={(e) => {
          e.stopPropagation();
          setTempAutoEvents([...formData.autoEvent]);
          setOpenDropdown(openDropdown === 'autoEvent' ? null : 'autoEvent');
        }}
        style={{
          height: '54px',
          backgroundColor: inputBg,
          border: `1px solid ${openDropdown === 'autoEvent' ? yellowColor : borderColor}`,
          borderRadius: '8px',
          padding: '6px 14px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          cursor: 'pointer',
          userSelect: 'none',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          {formData.autoEvent.length > 0 ? (
            <>
              <span style={{ fontSize: '11px', color: subtextColor, lineHeight: 1.1 }}>
                Auto-Event
              </span>
              <span
                style={{
                  fontSize: '13.5px',
                  fontWeight: 600,
                  color: textColor,
                  marginTop: '2px',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  maxWidth: '320px',
                }}
              >
                {formData.autoEvent.join(', ')}
              </span>
            </>
          ) : (
            <span style={{ fontSize: '13px', color: subtextColor }}>Auto-Event</span>
          )}
        </div>
        <ChevronDown size={16} color={subtextColor} />
      </div>

      {openDropdown === 'autoEvent' && (
        <div
          onClick={(e) => e.stopPropagation()}
          style={{
            position: 'absolute',
            top: '100%',
            left: 0,
            width: '100%',
            marginTop: '6px',
            backgroundColor: dropdownBg,
            border: `1px solid ${borderColor}`,
            borderRadius: '12px',
            padding: '16px',
            zIndex: 60,
            boxShadow: '0 12px 30px rgba(0, 0, 0, 0.6)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
            <span style={{ fontSize: '14px', fontWeight: 700, color: textColor }}>Auto-Event</span>
            <button
              type="button"
              onClick={() => setOpenDropdown(null)}
              style={{ background: 'none', border: 'none', color: subtextColor, cursor: 'pointer', padding: 0 }}
            >
              <X size={14} />
            </button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {AUTO_EVENT_OPTIONS.map((opt) => {
              const isChecked = tempAutoEvents.includes(opt);
              return (
                <div
                  key={opt}
                  onClick={() => {
                    if (isChecked) {
                      setTempAutoEvents(tempAutoEvents.filter((item) => item !== opt));
                    } else {
                      setTempAutoEvents([...tempAutoEvents, opt]);
                    }
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '6px 4px',
                    cursor: 'pointer',
                  }}
                >
                  <span style={{ fontSize: '13px', color: textColor, fontWeight: isChecked ? 600 : 400 }}>
                    {opt}
                  </span>
                  <div
                    style={{
                      width: '16px',
                      height: '16px',
                      borderRadius: '4px',
                      border: isChecked ? `1px solid ${yellowColor}` : `1px solid ${subtextColor}`,
                      backgroundColor: isChecked ? yellowColor : 'transparent',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {isChecked && <Check size={11} color="#000000" strokeWidth={3} />}
                  </div>
                </div>
              );
            })}
          </div>

          <div style={{ display: 'flex', gap: '8px', marginTop: '14px', paddingTop: '10px', borderTop: `1px solid ${borderColor}` }}>
            <button
              type="button"
              onClick={() => setOpenDropdown(null)}
              style={{
                flex: 1,
                height: '34px',
                backgroundColor: isLightMode ? '#F3F4F6' : '#1C1C1E',
                color: textColor,
                border: `1px solid ${borderColor}`,
                borderRadius: '6px',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Discard
            </button>
            <button
              type="button"
              onClick={() => {
                setFormData((prev) => ({ ...prev, autoEvent: tempAutoEvents }));
                setOpenDropdown(null);
              }}
              style={{
                flex: 1,
                height: '34px',
                backgroundColor: yellowColor,
                color: '#000000',
                border: 'none',
                borderRadius: '6px',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '4px',
              }}
            >
              <span>Save</span>
              <Box2BoxPulsingBadge size={12} inverted={false} />
            </button>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '24px',
        width: '100%',
        maxWidth: '820px',
        margin: 0,
        padding: '24px 24px 60px 24px',
        fontFamily: 'var(--font-outfit), sans-serif',
        boxSizing: 'border-box',
      }}
      onClick={() => setOpenDropdown(null)}
    >
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {/* Single Form Container (Rule 6 natural background, 1px border) */}
        <div
          style={{
            backgroundColor: cardBg,
            border: `1px solid ${borderColor}`,
            borderRadius: '12px',
            padding: '24px',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
          }}
        >
          {/* Row 1: Trigger type & Metric */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            {renderTriggerTypeField()}
            {renderMetricField()}
          </div>

          {/* Row 2: Condition & Threshold */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            {renderConditionField()}
            {renderThresholdField()}
          </div>

          {mode === 'edit' ? (
            /* Edit Mode (Strictly matching Figma Image 4): exactly 4 rows, NO threshold type */
            <>
              {/* Row 3: Time value & Time window */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                {renderTimeValueField()}
                {renderTimeWindowField()}
              </div>

              {/* Row 4: Scope & Auto-Event */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                {renderScopeField()}
                {renderAutoEventField()}
              </div>
            </>
          ) : (
            /* Create Mode (Strictly matching Figma Image 2): 5 rows with Threshold type */
            <>
              {/* Row 3: Threshold type & Time value */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                {renderThresholdTypeField()}
                {renderTimeValueField()}
              </div>

              {/* Row 4: Time window & Scope */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                {renderTimeWindowField()}
                {renderScopeField()}
              </div>

              {/* Row 5: Auto-Event */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                {renderAutoEventField()}
                <div />
              </div>
            </>
          )}
        </div>

        {/* Submit Button Underneath Container */}
        <div>
          <button
            type="submit"
            disabled={!isValid && mode === 'create'}
            style={{
              backgroundColor: isValid || mode === 'edit' ? yellowColor : '#352F17',
              color: isValid || mode === 'edit' ? '#000000' : '#736B42',
              fontWeight: 700,
              fontSize: '13.5px',
              border: 'none',
              borderRadius: '8px',
              padding: '10px 24px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              cursor: isValid || mode === 'edit' ? 'pointer' : 'not-allowed',
              boxShadow: isValid || mode === 'edit' ? '0 2px 8px rgba(245, 200, 66, 0.25)' : 'none',
              transition: 'all 0.15s ease',
            }}
          >
            <span>{mode === 'create' ? 'Create trigger' : 'Update trigger'}</span>
            <Box2BoxPulsingBadge size={14} inverted={false} />
          </button>
        </div>
      </form>
    </div>
  );
};
