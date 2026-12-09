using System;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.IO;
using System.Windows.Forms;

namespace FightingGameGUI
{
    // ================================================================
    // ARENA BACKGROUND
    // ================================================================
    public class ArenaPanel : Panel
    {
        private Image backdrop;

        public Image Backdrop
        {
            get { return backdrop; }
            set
            {
                backdrop = value;
                Invalidate();
            }
        }

        public ArenaPanel()
        {
            DoubleBuffered = true;
            ResizeRedraw = true;
        }

        protected override void OnPaintBackground(PaintEventArgs e)
        {
            Graphics g = e.Graphics;

            if (backdrop == null)
            {
                g.Clear(BackColor);
                return;
            }

            float scale = Math.Max(
                (float)Width / backdrop.Width,
                (float)Height / backdrop.Height);

            float srcW = Width / scale;
            float srcH = Height / scale;

            float srcX =
                (backdrop.Width - srcW) / 2f;

            float srcY =
                (backdrop.Height - srcH) / 2f;

            g.InterpolationMode =
                InterpolationMode.HighQualityBicubic;

            g.DrawImage(
                backdrop,
                new Rectangle(
                    0,
                    0,
                    Width,
                    Height),
                srcX,
                srcY,
                srcW,
                srcH,
                GraphicsUnit.Pixel);
        }
    }

    // ================================================================
    // CHARACTER PICTURE BOX WITH ATTACK EFFECTS
    // ================================================================
    public class FighterPictureBox : PictureBox
    {
        public bool EffectActive { get; set; }

        public PlayerAction EffectAction { get; set; }

        public bool EffectHit { get; set; }

        public bool EffectMiss { get; set; }

        public bool IsAttacker { get; set; }

        public int EffectTick { get; set; }

        public FighterPictureBox()
        {
            BackColor = Color.Transparent;

            SizeMode =
                PictureBoxSizeMode.Zoom;

            DoubleBuffered = true;

            SetStyle(
                ControlStyles.UserPaint |
                ControlStyles.AllPaintingInWmPaint |
                ControlStyles.OptimizedDoubleBuffer,
                true);
        }

        protected override void OnPaint(PaintEventArgs e)
        {
            // First draw the actual PNG.
            base.OnPaint(e);

            if (!EffectActive)
                return;

            Graphics g = e.Graphics;

            g.SmoothingMode =
                SmoothingMode.AntiAlias;

            if (EffectAction == PlayerAction.Basic)
            {
                DrawBasicEffect(g);
            }
            else if (EffectAction == PlayerAction.Special)
            {
                DrawSpecialEffect(g);
            }
            else if (EffectAction == PlayerAction.Defend)
            {
                DrawDefendEffect(g);
            }
        }

        // ============================================================
        // BASIC ATTACK EFFECT
        // ============================================================
        private void DrawBasicEffect(Graphics g)
        {
            int w = Width;
            int h = Height;

            // --------------------------------------------------------
            // ATTACKER: speed/slash lines
            // --------------------------------------------------------
            if (IsAttacker)
            {
                using (Pen white =
                    new Pen(
                        Color.White,
                        Math.Max(3, w / 40)))
                using (Pen yellow =
                    new Pen(
                        Color.Gold,
                        Math.Max(2, w / 60)))
                {
                    if (EffectTick < 180)
                    {
                        if (IsFacingRight())
                        {
                            g.DrawLine(
                                white,
                                w / 2,
                                h / 3,
                                w - 15,
                                h / 3);

                            g.DrawLine(
                                yellow,
                                w / 3,
                                h / 2,
                                w - 20,
                                h / 2);

                            g.DrawLine(
                                yellow,
                                w / 2,
                                h * 2 / 3,
                                w - 15,
                                h * 2 / 3);
                        }
                        else
                        {
                            g.DrawLine(
                                white,
                                w / 2,
                                h / 3,
                                15,
                                h / 3);

                            g.DrawLine(
                                yellow,
                                w * 2 / 3,
                                h / 2,
                                20,
                                h / 2);

                            g.DrawLine(
                                yellow,
                                w / 2,
                                h * 2 / 3,
                                15,
                                h * 2 / 3);
                        }
                    }
                }
            }

            // --------------------------------------------------------
            // DEFENDER: impact effect
            // --------------------------------------------------------
            if (!IsAttacker && EffectHit)
            {
                int cx = w / 2;
                int cy = h / 2;

                int pulse =
                    25 +
                    (EffectTick % 35);

                // White flash
                using (SolidBrush flash =
                    new SolidBrush(
                        Color.FromArgb(
                            130,
                            Color.White)))
                {
                    g.FillEllipse(
                        flash,
                        cx - pulse / 2,
                        cy - pulse / 2,
                        pulse,
                        pulse);
                }

                // Orange impact circle
                using (Pen circle =
                    new Pen(
                        Color.Orange,
                        5))
                {
                    g.DrawEllipse(
                        circle,
                        cx - pulse / 2,
                        cy - pulse / 2,
                        pulse,
                        pulse);
                }

                // Impact star
                using (Pen star =
                    new Pen(
                        Color.Yellow,
                        5))
                {
                    int length = 45;

                    g.DrawLine(
                        star,
                        cx - length,
                        cy,
                        cx + length,
                        cy);

                    g.DrawLine(
                        star,
                        cx,
                        cy - length,
                        cx,
                        cy + length);

                    g.DrawLine(
                        star,
                        cx - 32,
                        cy - 32,
                        cx + 32,
                        cy + 32);

                    g.DrawLine(
                        star,
                        cx + 32,
                        cy - 32,
                        cx - 32,
                        cy + 32);
                }

                // Small particles
                using (SolidBrush particle =
                    new SolidBrush(
                        Color.Orange))
                {
                    g.FillEllipse(
                        particle,
                        cx - 55,
                        cy - 15,
                        8,
                        8);

                    g.FillEllipse(
                        particle,
                        cx + 45,
                        cy - 30,
                        8,
                        8);

                    g.FillEllipse(
                        particle,
                        cx - 35,
                        cy + 40,
                        7,
                        7);

                    g.FillEllipse(
                        particle,
                        cx + 35,
                        cy + 30,
                        7,
                        7);
                }
            }

            // --------------------------------------------------------
            // MISS EFFECT
            // --------------------------------------------------------
            if (!IsAttacker && EffectMiss)
            {
                int cx = w / 2;
                int cy = h / 2;

                using (Pen miss =
                    new Pen(
                        Color.LightGray,
                        5))
                {
                    g.DrawLine(
                        miss,
                        cx - 35,
                        cy - 35,
                        cx + 35,
                        cy + 35);

                    g.DrawLine(
                        miss,
                        cx + 35,
                        cy - 35,
                        cx - 35,
                        cy + 35);
                }
            }
        }

        // ============================================================
        // SPECIAL ATTACK EFFECT
        // ============================================================
        private void DrawSpecialEffect(Graphics g)
        {
            int w = Width;
            int h = Height;

            int cx = w / 2;
            int cy = h / 2;

            // --------------------------------------------------------
            // ATTACKER ENERGY
            // --------------------------------------------------------
            if (IsAttacker)
            {
                int radius =
                    30 +
                    (EffectTick % 60);

                // Outer energy ring
                using (Pen outer =
                    new Pen(
                        Color.Cyan,
                        6))
                {
                    g.DrawEllipse(
                        outer,
                        cx - radius,
                        cy - radius,
                        radius * 2,
                        radius * 2);
                }

                // Inner energy ring
                int innerRadius =
                    radius / 2;

                using (Pen inner =
                    new Pen(
                        Color.DeepSkyBlue,
                        4))
                {
                    g.DrawEllipse(
                        inner,
                        cx - innerRadius,
                        cy - innerRadius,
                        innerRadius * 2,
                        innerRadius * 2);
                }

                // Energy core
                using (SolidBrush core =
                    new SolidBrush(
                        Color.FromArgb(
                            220,
                            Color.Cyan)))
                {
                    g.FillEllipse(
                        core,
                        cx - 20,
                        cy - 20,
                        40,
                        40);
                }

                // White core
                using (SolidBrush white =
                    new SolidBrush(
                        Color.White))
                {
                    g.FillEllipse(
                        white,
                        cx - 8,
                        cy - 8,
                        16,
                        16);
                }

                // Energy rays
                using (Pen ray =
                    new Pen(
                        Color.White,
                        4))
                {
                    g.DrawLine(
                        ray,
                        cx - radius,
                        cy,
                        cx + radius,
                        cy);

                    g.DrawLine(
                        ray,
                        cx,
                        cy - radius,
                        cx,
                        cy + radius);

                    g.DrawLine(
                        ray,
                        cx - radius / 2,
                        cy - radius / 2,
                        cx + radius / 2,
                        cy + radius / 2);

                    g.DrawLine(
                        ray,
                        cx + radius / 2,
                        cy - radius / 2,
                        cx - radius / 2,
                        cy + radius / 2);
                }
            }

            // --------------------------------------------------------
            // SPECIAL HIT EFFECT
            // --------------------------------------------------------
            if (!IsAttacker && EffectHit)
            {
                int radius =
                    45 +
                    (EffectTick % 45);

                using (Pen impact =
                    new Pen(
                        Color.Cyan,
                        7))
                {
                    g.DrawEllipse(
                        impact,
                        cx - radius,
                        cy - radius,
                        radius * 2,
                        radius * 2);
                }

                using (SolidBrush flash =
                    new SolidBrush(
                        Color.FromArgb(
                            100,
                            Color.White)))
                {
                    g.FillEllipse(
                        flash,
                        cx - 25,
                        cy - 25,
                        50,
                        50);
                }

                // Electric rays
                using (Pen ray =
                    new Pen(
                        Color.DeepSkyBlue,
                        5))
                {
                    g.DrawLine(
                        ray,
                        cx - 55,
                        cy,
                        cx + 55,
                        cy);

                    g.DrawLine(
                        ray,
                        cx,
                        cy - 55,
                        cx,
                        cy + 55);

                    g.DrawLine(
                        ray,
                        cx - 40,
                        cy - 40,
                        cx + 40,
                        cy + 40);

                    g.DrawLine(
                        ray,
                        cx + 40,
                        cy - 40,
                        cx - 40,
                        cy + 40);
                }
            }

            // --------------------------------------------------------
            // SPECIAL MISS
            // --------------------------------------------------------
            if (!IsAttacker && EffectMiss)
            {
                using (Pen miss =
                    new Pen(
                        Color.Gray,
                        5))
                {
                    g.DrawArc(
                        miss,
                        30,
                        70,
                        w - 60,
                        100,
                        200,
                        120);
                }
            }
        }

        // ============================================================
        // DEFEND EFFECT
        // ============================================================
        private void DrawDefendEffect(Graphics g)
        {
            int w = Width;
            int h = Height;

            int cx = w / 2;
            int cy = h / 2;

            int radius =
                75 +
                (int)(
                    Math.Sin(
                        EffectTick * 0.15) *
                    8);

            // Blue glow
            using (SolidBrush glow =
                new SolidBrush(
                    Color.FromArgb(
                        35,
                        Color.DeepSkyBlue)))
            {
                g.FillEllipse(
                    glow,
                    cx - radius,
                    cy - radius,
                    radius * 2,
                    radius * 2);
            }

            // Outer shield
            using (Pen shield =
                new Pen(
                    Color.DeepSkyBlue,
                    7))
            {
                g.DrawEllipse(
                    shield,
                    cx - radius,
                    cy - radius,
                    radius * 2,
                    radius * 2);
            }

            // Inner shield
            int innerRadius =
                radius - 12;

            using (Pen inner =
                new Pen(
                    Color.Cyan,
                    3))
            {
                g.DrawEllipse(
                    inner,
                    cx - innerRadius,
                    cy - innerRadius,
                    innerRadius * 2,
                    innerRadius * 2);
            }

            // Shield shine
            using (Pen shine =
                new Pen(
                    Color.White,
                    4))
            {
                g.DrawArc(
                    shine,
                    cx - radius + 10,
                    cy - radius + 10,
                    (radius - 10) * 2,
                    (radius - 10) * 2,
                    200,
                    100);
            }
        }

        // ============================================================
        // DETERMINE SIDE
        // ============================================================
        private bool IsFacingRight()
        {
            // This is only used for the visual streak direction.
            // Minjay is normally on the left.
            return IsAttacker;
        }
    }

    // ================================================================
    // WINNER POPUP
    // ================================================================
    public class PopupCard : Panel
    {
        public PopupCard()
        {
            DoubleBuffered = true;

            BackColor =
                Color.FromArgb(
                    18,
                    18,
                    28);
        }

        protected override void OnPaint(PaintEventArgs e)
        {
            base.OnPaint(e);

            using (var outer =
                new Pen(
                    Color.Gold,
                    4))
            {
                e.Graphics.DrawRectangle(
                    outer,
                    2,
                    2,
                    Width - 5,
                    Height - 5);
            }

            using (var inner =
                new Pen(
                    Color.FromArgb(
                        140,
                        255,
                        215,
                        0),
                    1))
            {
                e.Graphics.DrawRectangle(
                    inner,
                    10,
                    10,
                    Width - 21,
                    Height - 21);
            }
        }
    }

    // ================================================================
    // MAIN FORM
    // ================================================================
    public class MainForm : Form
    {
        // ============================================================
        // IMAGE SETTINGS
        // ============================================================

        private const string BackgroundFile =
            "background.png";

        private const string MinjayFile =
            "Minjay.png";

        private const string EthanFile =
            "Ethan.png";

        private static readonly bool FlipMinjayImage =
            false;

        private static readonly bool FlipEthanImage =
            false;

        private static readonly string[] ImageFolders =
        {
            @"Resources\Images",
            ""
        };

        // ============================================================
        // GAME
        // ============================================================

        private GameEngine engine;

        private const int GameWidth = 900;
        private const int GameHeight = 660;

        private float scale = 1f;

        private int offsetX;
        private int offsetY;

        // ============================================================
        // ARENA
        // ============================================================

        private ArenaPanel arena;

        // ============================================================
        // TOP INFO
        // ============================================================

        private Label lblRoundInfo;
        private Label lblRoundBanner;
        private Label lblScore;
        private Label lblTurn;

        // ============================================================
        // MINJAY
        // ============================================================

        private Label lblPlayerName;

        private Panel pnlPlayerHpBack;
        private Panel pnlPlayerHpFill;

        private Label lblPlayerHp;
        private Label lblGuardMinjay;
        private Label lblDamageMinjay;

        // ============================================================
        // ETHAN
        // ============================================================

        private Label lblOpponentName;

        private Panel pnlOpponentHpBack;
        private Panel pnlOpponentHpFill;

        private Label lblOpponentHp;
        private Label lblGuardEthan;
        private Label lblDamageEthan;

        private Label lblVs;

        // ============================================================
        // CHARACTERS
        // ============================================================

        private FighterPictureBox picMinjay;
        private FighterPictureBox picEthan;

        private Point minjayHome;
        private Point ethanHome;

        private Point minjayAttackPos;
        private Point ethanAttackPos;

        // ============================================================
        // BOTTOM
        // ============================================================

        private Label lblControls;
        private TextBox txtLog;

        // ============================================================
        // POPUP
        // ============================================================

        private PopupCard popupCard;

        private Label lblPopupTitle;
        private Label lblPopupWinner;
        private Label lblPopupScore;

        private Button btnNext;

        // ============================================================
        // ANIMATION
        // ============================================================

        private System.Windows.Forms.Timer animTimer;

        private int animTick;

        private bool isAnimating;

        private bool animAttackerIsPlayer;

        private PlayerAction animAction;

        private bool animHit;

        private int animDamage;

        private bool impactApplied;

        private const int LUNGE_MS = 150;
        private const int IMPACT_MS = 200;
        private const int RETURN_MS = 150;
        private const int GUARD_MS = 500;
        private const int ANIM_INTERVAL = 20;

        // ============================================================
        // IDLE
        // ============================================================

        private System.Windows.Forms.Timer idleTimer;

        private int bobTick;

        // ============================================================
        // ROUND BANNER
        // ============================================================

        private System.Windows.Forms.Timer bannerTimer;

        private int bannerStage;

        private bool fightingEnabled;

        // ============================================================
        // CONSTRUCTOR
        // ============================================================

        public MainForm()
        {
            InitializeComponent();
            StartNewMatch();
        }

        // ============================================================
        // SCALING
        // ============================================================

        private int S(int v)
        {
            return (int)Math.Round(
                v * scale);
        }

        private int X(int rawLeft)
        {
            return offsetX +
                   S(rawLeft);
        }

        private int Y(int rawTop)
        {
            return offsetY +
                   S(rawTop);
        }

        private Font F(
            float size,
            FontStyle style,
            string family = "Segoe UI")
        {
            return new Font(
                family,
                Math.Max(
                    6f,
                    size * scale),
                style);
        }

        // ============================================================
        // LABEL CREATOR
        // ============================================================

        private Label MakeLabel(
            int x,
            int y,
            int w,
            int h,
            string text,
            float size,
            FontStyle style,
            Color color,
            ContentAlignment align)
        {
            return new Label
            {
                AutoSize = false,

                Left = X(x),
                Top = Y(y),

                Width = S(w),
                Height = S(h),

                Text = text,

                Font =
                    F(
                        size,
                        style),

                ForeColor =
                    color,

                BackColor =
                    Color.Transparent,

                TextAlign =
                    align
            };
        }

        // ============================================================
        // INITIALIZE COMPONENT
        // ============================================================

        private void InitializeComponent()
        {
            Text =
                "Fighting Game";

            AutoScaleMode =
                AutoScaleMode.None;

            BackColor =
                Color.Black;

            DoubleBuffered =
                true;

            Rectangle screen =
                Screen.PrimaryScreen.Bounds;

            FormBorderStyle =
                FormBorderStyle.None;

            WindowState =
                FormWindowState.Maximized;

            Bounds =
                screen;

            scale =
                Math.Min(
                    screen.Width /
                    (float)GameWidth,

                    screen.Height /
                    (float)GameHeight);

            offsetX =
                (screen.Width -
                 S(GameWidth)) / 2;

            offsetY =
                (screen.Height -
                 S(GameHeight)) / 2;

            KeyPreview =
                true;

            KeyDown +=
                MainForm_KeyDown;

            // ========================================================
            // BACKGROUND
            // ========================================================

            arena =
                new ArenaPanel
                {
                    Dock =
                        DockStyle.Fill,

                    BackColor =
                        Color.FromArgb(
                            20,
                            20,
                            30),

                    Backdrop =
                        LoadImageOrNull(
                            BackgroundFile,
                            false)
                };

            Controls.Add(arena);

            // ========================================================
            // TOP INFO
            // ========================================================

            lblRoundInfo =
                MakeLabel(
                    300,
                    6,
                    300,
                    34,
                    "ROUND 1 / 3",
                    16F,
                    FontStyle.Bold,
                    Color.White,
                    ContentAlignment.MiddleCenter);

            lblScore =
                MakeLabel(
                    740,
                    12,
                    140,
                    24,
                    "Score: 0 - 0",
                    11F,
                    FontStyle.Bold,
                    Color.White,
                    ContentAlignment.MiddleRight);

            lblRoundBanner =
                MakeLabel(
                    300,
                    290,
                    300,
                    80,
                    "",
                    34F,
                    FontStyle.Bold,
                    Color.Gold,
                    ContentAlignment.MiddleCenter);

            lblRoundBanner.Visible =
                false;

            // ========================================================
            // MINJAY UI
            // ========================================================

            lblPlayerName =
                MakeLabel(
                    30,
                    46,
                    350,
                    30,
                    "Minjay",
                    15F,
                    FontStyle.Bold,
                    Color.White,
                    ContentAlignment.MiddleLeft);

            pnlPlayerHpBack =
                new Panel
                {
                    Left =
                        X(30),

                    Top =
                        Y(78),

                    Width =
                        S(350),

                    Height =
                        S(26),

                    BackColor =
                        Color.FromArgb(
                            40,
                            40,
                            40),

                    BorderStyle =
                        BorderStyle.FixedSingle
                };

            pnlPlayerHpFill =
                new Panel
                {
                    BackColor =
                        Color.LimeGreen
                };

            pnlPlayerHpBack.Controls.Add(
                pnlPlayerHpFill);

            lblPlayerHp =
                MakeLabel(
                    30,
                    106,
                    350,
                    18,
                    "100/100",
                    9F,
                    FontStyle.Bold,
                    Color.White,
                    ContentAlignment.MiddleRight);

            // ========================================================
            // ETHAN UI
            // ========================================================

            lblOpponentName =
                MakeLabel(
                    520,
                    46,
                    350,
                    30,
                    "Ethan",
                    15F,
                    FontStyle.Bold,
                    Color.White,
                    ContentAlignment.MiddleRight);

            pnlOpponentHpBack =
                new Panel
                {
                    Left =
                        X(520),

                    Top =
                        Y(78),

                    Width =
                        S(350),

                    Height =
                        S(26),

                    BackColor =
                        Color.FromArgb(
                            40,
                            40,
                            40),

                    BorderStyle =
                        BorderStyle.FixedSingle
                };

            pnlOpponentHpFill =
                new Panel
                {
                    BackColor =
                        Color.LimeGreen
                };

            pnlOpponentHpBack.Controls.Add(
                pnlOpponentHpFill);

            lblOpponentHp =
                MakeLabel(
                    520,
                    106,
                    350,
                    18,
                    "100/100",
                    9F,
                    FontStyle.Bold,
                    Color.White,
                    ContentAlignment.MiddleLeft);

            lblVs =
                MakeLabel(
                    430,
                    78,
                    40,
                    26,
                    "VS",
                    12F,
                    FontStyle.Bold,
                    Color.Gold,
                    ContentAlignment.MiddleCenter);

            // ========================================================
            // TURN
            // ========================================================

            lblTurn =
                MakeLabel(
                    300,
                    130,
                    300,
                    24,
                    "",
                    11F,
                    FontStyle.Bold,
                    Color.Cyan,
                    ContentAlignment.MiddleCenter);

            // ========================================================
            // CHARACTER POSITIONS
            // ========================================================

            Size charSize =
                new Size(
                    S(200),
                    S(300));

            minjayHome =
                new Point(
                    X(80),
                    Y(195));

            ethanHome =
                new Point(
                    X(620),
                    Y(195));

            minjayAttackPos =
                new Point(
                    minjayHome.X +
                    S(140),

                    minjayHome.Y);

            ethanAttackPos =
                new Point(
                    ethanHome.X -
                    S(140),

                    ethanHome.Y);

            // ========================================================
            // MINJAY IMAGE
            // ========================================================

            picMinjay =
                new FighterPictureBox
                {
                    Location =
                        minjayHome,

                    Size =
                        charSize,

                    SizeMode =
                        PictureBoxSizeMode.Zoom,

                    BackColor =
                        Color.Transparent,

                    Image =
                        LoadImageOrNull(
                            MinjayFile,
                            FlipMinjayImage)
                };

            if (picMinjay.Image == null)
            {
                picMinjay.BackColor =
                    Color.SteelBlue;
            }

            // ========================================================
            // ETHAN IMAGE
            // ========================================================

            picEthan =
                new FighterPictureBox
                {
                    Location =
                        ethanHome,

                    Size =
                        charSize,

                    SizeMode =
                        PictureBoxSizeMode.Zoom,

                    BackColor =
                        Color.Transparent,

                    Image =
                        LoadImageOrNull(
                            EthanFile,
                            FlipEthanImage)
                };

            if (picEthan.Image == null)
            {
                picEthan.BackColor =
                    Color.IndianRed;
            }

            // ========================================================
            // DAMAGE LABELS
            // ========================================================

            lblDamageMinjay =
                new Label
                {
                    AutoSize = false,

                    Left =
                        minjayHome.X +
                        S(50),

                    Top =
                        minjayHome.Y -
                        S(34),

                    Width =
                        S(100),

                    Height =
                        S(30),

                    TextAlign =
                        ContentAlignment.MiddleCenter,

                    Font =
                        F(
                            16F,
                            FontStyle.Bold),

                    ForeColor =
                        Color.Red,

                    BackColor =
                        Color.Transparent,

                    Visible =
                        false
                };

            lblDamageEthan =
                new Label
                {
                    AutoSize = false,

                    Left =
                        ethanHome.X +
                        S(50),

                    Top =
                        ethanHome.Y -
                        S(34),

                    Width =
                        S(100),

                    Height =
                        S(30),

                    TextAlign =
                        ContentAlignment.MiddleCenter,

                    Font =
                        F(
                            16F,
                            FontStyle.Bold),

                    ForeColor =
                        Color.Red,

                    BackColor =
                        Color.Transparent,

                    Visible =
                        false
                };

            // ========================================================
            // GUARD LABELS
            // ========================================================

            lblGuardMinjay =
                new Label
                {
                    AutoSize = false,

                    Left =
                        minjayHome.X +
                        S(50),

                    Top =
                        minjayHome.Y +
                        S(304),

                    Width =
                        S(100),

                    Height =
                        S(22),

                    TextAlign =
                        ContentAlignment.MiddleCenter,

                    Font =
                        F(
                            10F,
                            FontStyle.Bold),

                    ForeColor =
                        Color.DeepSkyBlue,

                    BackColor =
                        Color.Transparent,

                    Text =
                        "GUARD",

                    Visible =
                        false
                };

            lblGuardEthan =
                new Label
                {
                    AutoSize = false,

                    Left =
                        ethanHome.X +
                        S(50),

                    Top =
                        ethanHome.Y +
                        S(304),

                    Width =
                        S(100),

                    Height =
                        S(22),

                    TextAlign =
                        ContentAlignment.MiddleCenter,

                    Font =
                        F(
                            10F,
                            FontStyle.Bold),

                    ForeColor =
                        Color.DeepSkyBlue,

                    BackColor =
                        Color.Transparent,

                    Text =
                        "GUARD",

                    Visible =
                        false
                };

            // ========================================================
            // CONTROLS
            // ========================================================

            lblControls =
                new Label
                {
                    AutoSize = false,

                    Left =
                        X(20),

                    Top =
                        Y(550),

                    Width =
                        S(250),

                    Height =
                        S(100),

                    BackColor =
                        Color.FromArgb(
                            25,
                            25,
                            25),

                    ForeColor =
                        Color.White,

                    Font =
                        F(
                            8F,
                            FontStyle.Regular),

                    Padding =
                        new Padding(
                            S(8),
                            S(4),
                            0,
                            0),

                    Text =
                        "MINJAY\r\n" +
                        "F = Basic   G = Special   H = Defend\r\n" +
                        "\r\n" +
                        "ETHAN\r\n" +
                        "K = Basic   L = Special   ; = Defend\r\n" +
                        "\r\n" +
                        "Esc = Quit"
                };

            // ========================================================
            // LOG
            // ========================================================

            txtLog =
                new TextBox
                {
                    Left =
                        X(290),

                    Top =
                        Y(550),

                    Width =
                        S(590),

                    Height =
                        S(100),

                    Multiline =
                        true,

                    ReadOnly =
                        true,

                    TabStop =
                        false,

                    ScrollBars =
                        ScrollBars.Vertical,

                    BackColor =
                        Color.Black,

                    ForeColor =
                        Color.LightGreen,

                    Font =
                        F(
                            8F,
                            FontStyle.Regular,
                            "Consolas")
                };

            // ========================================================
            // WINNER POPUP
            // ========================================================

            popupCard =
                new PopupCard
                {
                    Width =
                        S(560),

                    Height =
                        S(280),

                    Visible =
                        false
                };

            popupCard.Left =
                offsetX +
                (S(GameWidth) -
                 popupCard.Width) / 2;

            popupCard.Top =
                offsetY +
                (S(GameHeight) -
                 popupCard.Height) / 2;

            lblPopupTitle =
                new Label
                {
                    AutoSize = false,

                    Left = 0,

                    Top =
                        S(24),

                    Width =
                        popupCard.Width,

                    Height =
                        S(40),

                    TextAlign =
                        ContentAlignment.MiddleCenter,

                    Font =
                        F(
                            20F,
                            FontStyle.Bold),

                    ForeColor =
                        Color.Gold,

                    BackColor =
                        Color.Transparent,

                    Text =
                        "ROUND 1 WINNER"
                };

            lblPopupWinner =
                new Label
                {
                    AutoSize = false,

                    Left =
                        S(10),

                    Top =
                        S(72),

                    Width =
                        popupCard.Width -
                        S(20),

                    Height =
                        S(80),

                    TextAlign =
                        ContentAlignment.MiddleCenter,

                    Font =
                        F(
                            40F,
                            FontStyle.Bold),

                    ForeColor =
                        Color.White,

                    BackColor =
                        Color.Transparent,

                    Text =
                        "MINJAY WINS!"
                };

            lblPopupScore =
                new Label
                {
                    AutoSize = false,

                    Left = 0,

                    Top =
                        S(158),

                    Width =
                        popupCard.Width,

                    Height =
                        S(30),

                    TextAlign =
                        ContentAlignment.MiddleCenter,

                    Font =
                        F(
                            14F,
                            FontStyle.Bold),

                    ForeColor =
                        Color.LightGray,

                    BackColor =
                        Color.Transparent,

                    Text =
                        "Score: 0 - 0"
                };

            btnNext =
                new Button
                {
                    Width =
                        S(240),

                    Height =
                        S(46),

                    Top =
                        S(210),

                    FlatStyle =
                        FlatStyle.Flat,

                    BackColor =
                        Color.Gold,

                    ForeColor =
                        Color.Black,

                    Font =
                        F(
                            14F,
                            FontStyle.Bold),

                    Text =
                        "NEXT ROUND"
                };

            btnNext.Left =
                (popupCard.Width -
                 btnNext.Width) / 2;

            btnNext.FlatAppearance
                .BorderSize = 0;

            btnNext.Click +=
                BtnNext_Click;

            popupCard.Controls.Add(
                lblPopupTitle);

            popupCard.Controls.Add(
                lblPopupWinner);

            popupCard.Controls.Add(
                lblPopupScore);

            popupCard.Controls.Add(
                btnNext);

            // ========================================================
            // ADD CONTROLS
            // ========================================================

            arena.Controls.AddRange(
                new Control[]
                {
                    picMinjay,
                    picEthan,

                    lblDamageMinjay,
                    lblDamageEthan,

                    lblGuardMinjay,
                    lblGuardEthan,

                    lblPlayerName,
                    pnlPlayerHpBack,
                    lblPlayerHp,

                    lblOpponentName,
                    pnlOpponentHpBack,
                    lblOpponentHp,

                    lblVs,

                    lblRoundInfo,
                    lblScore,
                    lblTurn,

                    lblRoundBanner,

                    lblControls,
                    txtLog,

                    popupCard
                });

            ApplyLayerOrder();

            // ========================================================
            // ATTACK TIMER
            // ========================================================

            animTimer =
                new System.Windows.Forms.Timer
                {
                    Interval =
                        ANIM_INTERVAL
                };

            animTimer.Tick +=
                AnimTimer_Tick;

            // ========================================================
            // IDLE TIMER
            // ========================================================

            idleTimer =
                new System.Windows.Forms.Timer
                {
                    Interval =
                        100
                };

            idleTimer.Tick +=
                IdleTimer_Tick;

            idleTimer.Start();

            // ========================================================
            // ROUND BANNER TIMER
            // ========================================================

            bannerTimer =
                new System.Windows.Forms.Timer();

            bannerTimer.Tick +=
                BannerTimer_Tick;
        }

        // ============================================================
        // Z-ORDER
        // ============================================================

        private void ApplyLayerOrder()
        {
            Control[] backToFront =
            {
                picMinjay,
                picEthan,

                lblDamageMinjay,
                lblDamageEthan,

                lblGuardMinjay,
                lblGuardEthan,

                lblPlayerName,
                lblOpponentName,

                pnlPlayerHpBack,
                pnlOpponentHpBack,

                lblPlayerHp,
                lblOpponentHp,

                lblVs,

                lblRoundInfo,
                lblScore,
                lblTurn,

                lblRoundBanner,

                lblControls,
                txtLog,

                popupCard
            };

            foreach (Control c in backToFront)
            {
                c.BringToFront();
            }
        }

        // ============================================================
        // LOAD IMAGE
        // ============================================================

        private Image LoadImageOrNull(
            string fileName,
            bool flipHorizontally)
        {
            try
            {
                foreach (string folder
                         in ImageFolders)
                {
                    string fullPath =
                        Path.Combine(
                            AppDomain.CurrentDomain
                                .BaseDirectory,

                            folder,

                            fileName);

                    if (!File.Exists(fullPath))
                        continue;

                    using (
                        Image fromFile =
                            Image.FromFile(
                                fullPath))
                    {
                        Bitmap copy =
                            new Bitmap(
                                fromFile);

                        if (flipHorizontally)
                        {
                            copy.RotateFlip(
                                RotateFlipType
                                    .RotateNoneFlipX);
                        }

                        return copy;
                    }
                }
            }
            catch
            {
            }

            return null;
        }

        // ============================================================
        // START NEW MATCH
        // ============================================================

        private void StartNewMatch()
        {
            var playerBasic =
                new AttackMove(
                    "Heavy Punch",
                    10,
                    90);

            var playerSpecial =
                new AttackMove(
                    "Energy Burst",
                    25,
                    70);

            var player =
                new Charact(
                    "Minjay",
                    100,
                    playerBasic,
                    playerSpecial);

            var oppBasic =
                new AttackMove(
                    "Heavy Kick",
                    11,
                    90);

            var oppSpecial =
                new AttackMove(
                    "Thunder Clap",
                    23,
                    65);

            var opponent =
                new Charact(
                    "Ethan",
                    100,
                    oppBasic,
                    oppSpecial);

            engine =
                new GameEngine(
                    player,
                    opponent,
                    3);

            engine.StartNewRound();

            lblPlayerName.Text =
                player.Name;

            lblOpponentName.Text =
                opponent.Name;

            txtLog.Clear();

            popupCard.Visible =
                false;

            lblDamageMinjay.Visible =
                false;

            lblDamageEthan.Visible =
                false;

            ResetEffects();

            picMinjay.Location =
                minjayHome;

            picEthan.Location =
                ethanHome;

            AppendLog(
                $"--- {player.Name} VS {opponent.Name} ---");

            StartRoundBanner();

            RefreshUi();
        }

        // ============================================================
        // ROUND BANNER
        // ============================================================

        private void StartRoundBanner()
        {
            AppendLog(
                $"======== START OF ROUND {engine.RoundCount} OF {engine.MaxRounds} ========");

            fightingEnabled =
                false;

            lblRoundBanner.Text =
                $"ROUND {engine.RoundCount}";

            lblRoundBanner.Visible =
                true;

            bannerStage =
                0;

            bannerTimer.Stop();

            bannerTimer.Interval =
                900;

            bannerTimer.Start();
        }

        private void BannerTimer_Tick(
            object sender,
            EventArgs e)
        {
            bannerTimer.Stop();

            if (bannerStage == 0)
            {
                lblRoundBanner.Text =
                    "FIGHT!";

                fightingEnabled =
                    true;

                bannerStage =
                    1;

                bannerTimer.Interval =
                    700;

                bannerTimer.Start();
            }
            else
            {
                lblRoundBanner.Visible =
                    false;
            }
        }

        private void HideBanner()
        {
            bannerTimer.Stop();

            lblRoundBanner.Visible =
                false;
        }

        // ============================================================
        // IDLE BOBBING
        // ============================================================

        private void IdleTimer_Tick(
            object sender,
            EventArgs e)
        {
            bobTick++;

            if (isAnimating)
                return;

            int offset =
                (int)(
                    Math.Sin(
                        bobTick * 0.15) *
                    S(4));

            picMinjay.Top =
                minjayHome.Y +
                offset;

            picEthan.Top =
                ethanHome.Y +
                offset;
        }

        // ============================================================
        // KEYBOARD
        // ============================================================

        private void MainForm_KeyDown(
            object sender,
            KeyEventArgs e)
        {
            if (e.KeyCode ==
                Keys.Escape)
            {
                Close();
                return;
            }

            if (
                popupCard.Visible ||
                isAnimating ||
                !fightingEnabled)
            {
                return;
            }

            switch (e.KeyCode)
            {
                case Keys.F:
                    TryPlayerAction(
                        true,
                        PlayerAction.Basic);
                    break;

                case Keys.G:
                    TryPlayerAction(
                        true,
                        PlayerAction.Special);
                    break;

                case Keys.H:
                    TryPlayerAction(
                        true,
                        PlayerAction.Defend);
                    break;

                case Keys.K:
                    TryPlayerAction(
                        false,
                        PlayerAction.Basic);
                    break;

                case Keys.L:
                    TryPlayerAction(
                        false,
                        PlayerAction.Special);
                    break;

                case Keys.OemSemicolon:
                    TryPlayerAction(
                        false,
                        PlayerAction.Defend);
                    break;
            }
        }

        // ============================================================
        // TRY ACTION
        // ============================================================

        private void TryPlayerAction(
            bool isPlayerOneAction,
            PlayerAction action)
        {
            if (
                engine.RoundOver ||
                isAnimating)
            {
                return;
            }

            if (
                isPlayerOneAction !=
                engine.IsPlayerTurn)
            {
                return;
            }

            DoAction(action);
        }

        // ============================================================
        // DO ACTION
        // ============================================================

        private void DoAction(
            PlayerAction action)
        {
            bool attackerWasPlayer =
                engine.IsPlayerTurn;

            var lines =
                engine.ExecuteTurn(
                    action);

            foreach (var line in lines)
            {
                AppendLog(line);
            }

            StartAttackAnimation(
                attackerWasPlayer,
                action,
                engine.LastActionHit,
                engine.LastDamageDealt);
        }

        // ============================================================
        // START ATTACK ANIMATION
        // ============================================================

        private void StartAttackAnimation(
            bool attackerIsPlayer,
            PlayerAction action,
            bool hit,
            int damage)
        {
            if (lblRoundBanner.Visible)
            {
                HideBanner();
            }

            isAnimating =
                true;

            animAttackerIsPlayer =
                attackerIsPlayer;

            animAction =
                action;

            animHit =
                hit;

            animDamage =
                damage;

            animTick =
                0;

            impactApplied =
                false;

            // ========================================================
            // ENABLE EFFECT ON BOTH CHARACTER IMAGES
            // ========================================================

            picMinjay.EffectActive =
                true;

            picMinjay.EffectAction =
                action;

            picMinjay.EffectHit =
                false;

            picMinjay.EffectMiss =
                false;

            picMinjay.IsAttacker =
                attackerIsPlayer;

            picMinjay.EffectTick =
                0;

            picEthan.EffectActive =
                true;

            picEthan.EffectAction =
                action;

            picEthan.EffectHit =
                false;

            picEthan.EffectMiss =
                false;

            picEthan.IsAttacker =
                !attackerIsPlayer;

            picEthan.EffectTick =
                0;

            picMinjay.Invalidate();
            picEthan.Invalidate();

            // ========================================================
            // DEFEND
            // ========================================================

            if (action ==
                PlayerAction.Defend)
            {
                ShowActionPopup(
                    attackerIsPlayer,
                    "GUARD UP!",
                    Color.DeepSkyBlue);
            }

            animTimer.Start();
        }

        // ============================================================
        // ATTACK ANIMATION
        // ============================================================

        private void AnimTimer_Tick(
            object sender,
            EventArgs e)
        {
            animTick +=
                ANIM_INTERVAL;

            // Update effects
            picMinjay.EffectTick =
                animTick;

            picEthan.EffectTick =
                animTick;

            picMinjay.Invalidate();
            picEthan.Invalidate();

            // ========================================================
            // DEFEND
            // ========================================================

            if (
                animAction ==
                PlayerAction.Defend)
            {
                if (
                    animTick >=
                    GUARD_MS)
                {
                    FinishAnimation();
                }

                return;
            }

            PictureBox attackerBox =
                animAttackerIsPlayer
                ? picMinjay
                : picEthan;

            PictureBox defenderBox =
                animAttackerIsPlayer
                ? picEthan
                : picMinjay;

            Point attackerHome =
                animAttackerIsPlayer
                ? minjayHome
                : ethanHome;

            Point attackerForward =
                animAttackerIsPlayer
                ? minjayAttackPos
                : ethanAttackPos;

            Point defenderHome =
                animAttackerIsPlayer
                ? ethanHome
                : minjayHome;

            // ========================================================
            // LUNGE
            // ========================================================

            if (
                animTick <=
                LUNGE_MS)
            {
                double t =
                    (double)animTick /
                    LUNGE_MS;

                attackerBox.Location =
                    Lerp(
                        attackerHome,
                        attackerForward,
                        t);
            }

            // ========================================================
            // IMPACT
            // ========================================================

            else if (
                animTick <=
                LUNGE_MS +
                IMPACT_MS)
            {
                attackerBox.Location =
                    attackerForward;

                if (!impactApplied)
                {
                    impactApplied =
                        true;

                    UpdateHealthBarsOnly();

                    // ------------------------------------------------
                    // SHOW HIT EFFECT ON DEFENDER
                    // ------------------------------------------------

                    if (animAttackerIsPlayer)
                    {
                        picEthan.EffectHit =
                            animHit;

                        picEthan.EffectMiss =
                            !animHit;
                    }
                    else
                    {
                        picMinjay.EffectHit =
                            animHit;

                        picMinjay.EffectMiss =
                            !animHit;
                    }

                    picMinjay.Invalidate();
                    picEthan.Invalidate();

                    if (animHit)
                    {
                        ShowActionPopup(
                            !animAttackerIsPlayer,
                            $"-{animDamage}",
                            Color.Red);
                    }
                    else
                    {
                        ShowActionPopup(
                            !animAttackerIsPlayer,
                            "MISS",
                            Color.Gray);
                    }
                }

                // Character shake
                int elapsed =
                    animTick -
                    LUNGE_MS;

                int jitter =
                    animHit
                    ?
                    (
                        (elapsed /
                         ANIM_INTERVAL) %
                        2 == 0
                        ? S(5)
                        : -S(5)
                    )
                    : 0;

                defenderBox.Left =
                    defenderHome.X +
                    jitter;
            }

            // ========================================================
            // RETURN
            // ========================================================

            else if (
                animTick <=
                LUNGE_MS +
                IMPACT_MS +
                RETURN_MS)
            {
                defenderBox.Left =
                    defenderHome.X;

                double t =
                    (double)(
                        animTick -
                        LUNGE_MS -
                        IMPACT_MS)
                    /
                    RETURN_MS;

                attackerBox.Location =
                    Lerp(
                        attackerForward,
                        attackerHome,
                        t);
            }

            // ========================================================
            // FINISH
            // ========================================================

            else
            {
                attackerBox.Location =
                    attackerHome;

                defenderBox.Left =
                    defenderHome.X;

                FinishAnimation();
            }
        }

        // ============================================================
        // LERP
        // ============================================================

        private Point Lerp(
            Point a,
            Point b,
            double t)
        {
            int x =
                a.X +
                (int)(
                    (b.X - a.X) *
                    t);

            int y =
                a.Y +
                (int)(
                    (b.Y - a.Y) *
                    t);

            return new Point(
                x,
                y);
        }

        // ============================================================
        // ACTION POPUP
        // ============================================================

        private void ShowActionPopup(
            bool onMinjaySide,
            string text,
            Color color)
        {
            Label lbl =
                onMinjaySide
                ? lblDamageMinjay
                : lblDamageEthan;

            lbl.Text =
                text;

            lbl.ForeColor =
                color;

            lbl.Visible =
                true;
        }

        // ============================================================
        // RESET EFFECTS
        // ============================================================

        private void ResetEffects()
        {
            picMinjay.EffectActive =
                false;

            picMinjay.EffectHit =
                false;

            picMinjay.EffectMiss =
                false;

            picEthan.EffectActive =
                false;

            picEthan.EffectHit =
                false;

            picEthan.EffectMiss =
                false;

            picMinjay.Invalidate();
            picEthan.Invalidate();
        }

        // ============================================================
        // FINISH ANIMATION
        // ============================================================

        private void FinishAnimation()
        {
            animTimer.Stop();

            isAnimating =
                false;

            ResetEffects();

            lblDamageMinjay.Visible =
                false;

            lblDamageEthan.Visible =
                false;

            picMinjay.Location =
                minjayHome;

            picEthan.Location =
                ethanHome;

            RefreshUi();

            if (engine.RoundOver)
            {
                ShowRoundResult();
            }
        }

        // ============================================================
        // ROUND RESULT
        // ============================================================

        private void ShowRoundResult()
        {
            HideBanner();

            string scoreText =
                $"Score: {engine.PlayerWins} - {engine.OpponentWins}";

            if (engine.MatchOver)
            {
                ShowPopup(
                    "MATCH WINNER",

                    $"{engine.MatchWinner.Name.ToUpper()} WINS THE MATCH!",

                    26F,

                    scoreText,

                    "NEW MATCH");
            }
            else
            {
                ShowPopup(
                    $"ROUND {engine.RoundCount} WINNER",

                    $"{engine.RoundWinner.Name.ToUpper()} WINS!",

                    40F,

                    scoreText,

                    "NEXT ROUND");
            }
        }

        // ============================================================
        // SHOW POPUP
        // ============================================================

        private void ShowPopup(
            string title,
            string winnerText,
            float winnerFontSize,
            string scoreText,
            string buttonText)
        {
            lblPopupTitle.Text =
                title;

            lblPopupWinner.Text =
                winnerText;

            lblPopupWinner.Font =
                F(
                    winnerFontSize,
                    FontStyle.Bold);

            lblPopupScore.Text =
                scoreText;

            btnNext.Text =
                buttonText;

            popupCard.Visible =
                true;   

            popupCard.BringToFront();
        }

        // ============================================================
        // NEXT ROUND
        // ============================================================

        private void BtnNext_Click(
            object sender,
            EventArgs e)
        {
            if (engine.MatchOver)
            {
                StartNewMatch();
                return;
            }

            engine.AdvanceRound();

            AppendLog("");

            popupCard.Visible =
                false;

            ResetEffects();

            picMinjay.Location =
                minjayHome;

            picEthan.Location =
                ethanHome;

            StartRoundBanner();

            RefreshUi();
        }

        // ============================================================
        // REFRESH UI
        // ============================================================

        private void RefreshUi()
        {
            lblRoundInfo.Text =
                $"ROUND {engine.RoundCount} / {engine.MaxRounds}";

            lblScore.Text =
                $"Score: {engine.PlayerWins} - {engine.OpponentWins}";

            if (!engine.RoundOver)
            {
                lblTurn.Text =
                    $"{engine.CurrentTurnName.ToUpper()}'S TURN";
            }
            else
            {
                lblTurn.Text =
                    "";
            }

            UpdateHealthBarsOnly();

            lblGuardMinjay.Visible =
                engine.Player.Defendpoba;

            lblGuardEthan.Visible =
                engine.Opponent.Defendpoba;
        }

        // ============================================================
        // HEALTH BARS
        // ============================================================

        private void UpdateHealthBarsOnly()
        {
            int pFullWidth =
                pnlPlayerHpBack.ClientSize.Width -
                4;

            int pFillHeight =
                pnlPlayerHpBack.ClientSize.Height -
                4;

            double pPct =
                engine.Player.Health /
                (double)
                engine.Player.MaxHealth;

            int pFillWidth =
                Math.Max(
                    0,
                    (int)(
                        pFullWidth *
                        pPct));

            pnlPlayerHpFill.Size =
                new Size(
                    pFillWidth,
                    pFillHeight);

            pnlPlayerHpFill.Location =
                new Point(
                    2,
                    2);

            pnlPlayerHpFill.BackColor =
                GetHpColor(pPct);

            int oFullWidth =
                pnlOpponentHpBack.ClientSize.Width -
                4;

            int oFillHeight =
                pnlOpponentHpBack.ClientSize.Height -
                4;

            double oPct =
                engine.Opponent.Health /
                (double)
                engine.Opponent.MaxHealth;

            int oFillWidth =
                Math.Max(
                    0,
                    (int)(
                        oFullWidth *
                        oPct));

            pnlOpponentHpFill.Size =
                new Size(
                    oFillWidth,
                    oFillHeight);

            pnlOpponentHpFill.Location =
                new Point(
                    2 +
                    (oFullWidth -
                     oFillWidth),
                    2);

            pnlOpponentHpFill.BackColor =
                GetHpColor(oPct);

            lblPlayerHp.Text =
                $"{engine.Player.Health}/{engine.Player.MaxHealth}";

            lblOpponentHp.Text =
                $"{engine.Opponent.Health}/{engine.Opponent.MaxHealth}";
        }

        // ============================================================
        // HP COLOR
        // ============================================================

        private Color GetHpColor(
            double pct)
        {
            if (pct > 0.5)
                return Color.LimeGreen;

            if (pct > 0.2)
                return Color.Orange;

            return Color.Red;
        }

        // ============================================================
        // LOG
        // ============================================================

        private void AppendLog(
            string line)
        {
            txtLog.AppendText(
                line +
                Environment.NewLine);
        }
    }
}